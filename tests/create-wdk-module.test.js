import path from 'path'

import { jest } from '@jest/globals'

const mockFs = {
  pathExists: jest.fn(),
  ensureDir: jest.fn(),
  readdir: jest.fn(),
  readFile: jest.fn(),
  writeFile: jest.fn(),
  copy: jest.fn()
}

const mockOraInstance = {
  start: jest.fn().mockReturnThis(),
  succeed: jest.fn().mockReturnThis(),
  fail: jest.fn().mockReturnThis(),
  warn: jest.fn().mockReturnThis()
}

const mockExecSync = jest.fn()

jest.unstable_mockModule('fs-extra', () => ({ default: mockFs }))
jest.unstable_mockModule('ora', () => ({ default: () => mockOraInstance }))
jest.unstable_mockModule('child_process', () => ({ execSync: mockExecSync, spawn: jest.fn() }))

const { createWdkModule, generatePackageName } = await import('../src/create-wdk-module.js')

const WALLET_OPTIONS = {
  type: 'wallet',
  name: 'stellar',
  git: false
}

function createDirent (name, isDir) {
  return { name, isDirectory: () => isDir, isFile: () => !isDir }
}

function setupTemplateFs () {
  mockFs.pathExists.mockResolvedValue(false)
  mockFs.readdir.mockResolvedValue([createDirent('index.js', false)])
  mockFs.readFile.mockResolvedValue('{{MODULE_NAME}}')
}

describe('createWdkModule', () => {
  let mockExit

  beforeEach(() => {
    jest.clearAllMocks()
    mockExit = jest.spyOn(process, 'exit').mockImplementation((code) => {
      throw new Error(`process.exit(${code})`)
    })
    mockExecSync.mockReturnValue('Your Name')
  })

  afterEach(() => {
    mockExit.mockRestore()
  })

  test('should create the module directory and copy templates for a wallet module', async () => {
    setupTemplateFs()

    await createWdkModule(WALLET_OPTIONS)

    expect(mockFs.ensureDir).toHaveBeenCalled()
    expect(mockFs.writeFile).toHaveBeenCalled()
    expect(mockOraInstance.succeed).toHaveBeenCalledWith('Template files copied')
  })

  test('should exit without writing anything if the target directory already exists', async () => {
    const mockConsoleError = jest.spyOn(console, 'error').mockImplementation(() => {})
    setupTemplateFs()
    mockFs.pathExists.mockResolvedValue(true)

    await expect(createWdkModule({ ...WALLET_OPTIONS, git: true })).rejects.toThrow('process.exit(1)')

    expect(mockFs.pathExists).toHaveBeenCalledWith(path.resolve('wdk-wallet-stellar'))
    expect(mockConsoleError).toHaveBeenCalledWith(expect.stringContaining('wdk-wallet-stellar already exists'))
    expect(mockFs.ensureDir).not.toHaveBeenCalled()
    expect(mockFs.writeFile).not.toHaveBeenCalled()
    expect(mockExecSync).not.toHaveBeenCalled()

    mockConsoleError.mockRestore()
  })

  test('should generate correct template context with placeholder values', async () => {
    setupTemplateFs()

    await createWdkModule(WALLET_OPTIONS)

    const writtenContent = mockFs.writeFile.mock.calls[0][1]
    expect(writtenContent).toBe('wdk-wallet-stellar')
  })

  test('should append the variant to the wallet name', async () => {
    setupTemplateFs()

    await createWdkModule({ ...WALLET_OPTIONS, name: 'evm', variant: 'railgun' })

    const writtenContent = mockFs.writeFile.mock.calls[0][1]
    expect(writtenContent).toBe('wdk-wallet-evm-railgun')
  })

  test('should strip the scope prefix from the directory name', async () => {
    setupTemplateFs()

    await createWdkModule({
      type: 'wallet',
      name: 'stellar',
      scope: '@myorg',
      git: false
    })

    const ensureDirCalls = mockFs.ensureDir.mock.calls.map(c => c[0])
    const hasScopedDir = ensureDirCalls.some(dir => dir.includes('@myorg'))
    expect(hasScopedDir).toBe(false)
  })

  test('should initialize git when git option is true and git is available', async () => {
    setupTemplateFs()
    mockExecSync.mockReturnValue('git version 2.40.0')

    await createWdkModule({ ...WALLET_OPTIONS, git: true })

    const gitInitCalls = mockExecSync.mock.calls.filter(c => c[0] === 'git init')
    expect(gitInitCalls.length).toBe(1)
    expect(mockOraInstance.succeed).toHaveBeenCalledWith('Git repository initialized')
  })

  test('should skip git initialization when git option is false', async () => {
    setupTemplateFs()

    await createWdkModule(WALLET_OPTIONS)

    const gitInitCalls = mockExecSync.mock.calls.filter(c => c[0] === 'git init')
    expect(gitInitCalls.length).toBe(0)
  })
})

describe('generatePackageName', () => {
  test.each([
    [{ type: 'wallet', name: 'stellar' }, 'wdk-wallet-stellar'],
    [{ type: 'wallet', name: 'evm', variant: 'railgun' }, 'wdk-wallet-evm-railgun'],
    [{ type: 'swap', name: 'jupiter', blockchain: 'solana' }, 'wdk-protocol-swap-jupiter-solana'],
    [{ type: 'fiat', name: 'moonpay', scope: '@myorg' }, '@myorg/wdk-protocol-fiat-moonpay']
  ])('should generate the package name for %o', (options, expected) => {
    expect(generatePackageName(options)).toBe(expected)
  })
})
