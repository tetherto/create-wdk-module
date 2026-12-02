import { afterEach, beforeEach, describe, expect, test } from '@jest/globals'
import fs from 'fs-extra'
import path from 'path'
import os from 'os'
import { createWdkModule } from '../../src/create-wdk-module.js'

const SEED_NAME = 'create-wdk-module-integration-'

const ORIGINAL_CWD = process.cwd()

let tempDir
let outputDir

async function readGeneratedFile (relativePath) {
  return fs.readFile(path.join(outputDir, relativePath), 'utf-8')
}

async function readGeneratedJson (relativePath) {
  return fs.readJson(path.join(outputDir, relativePath))
}

async function fileExists (relativePath) {
  return fs.pathExists(path.join(outputDir, relativePath))
}

async function getAllTextFiles (dir) {
  const BINARY_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.gif', '.ico', '.woff', '.woff2', '.ttf', '.eot']
  const entries = await fs.readdir(dir, { withFileTypes: true })
  const files = []

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      if (entry.name !== '.git' && entry.name !== 'node_modules') {
        files.push(...await getAllTextFiles(fullPath))
      }
    } else if (!BINARY_EXTENSIONS.some(ext => entry.name.endsWith(ext))) {
      files.push(fullPath)
    }
  }

  return files
}

describe('create-wdk-module', () => {
  beforeEach(async () => {
    tempDir = await fs.mkdtemp(path.join(os.tmpdir(), SEED_NAME))
    outputDir = tempDir
    process.chdir(tempDir)
  })

  afterEach(async () => {
    process.chdir(ORIGINAL_CWD)
    await fs.remove(tempDir)
  })

  describe('wallet module', () => {
    const MODULE_NAME = 'stellar'
    const EXPECTED_PACKAGE_NAME = 'wdk-wallet-stellar'
    const EXPECTED_DESCRIPTION = 'WDK module to create and manage BIP-32 wallets for the stellar blockchain.'

    beforeEach(async () => {
      await createWdkModule({ type: 'wallet', name: MODULE_NAME, git: false })
      outputDir = path.join(outputDir, EXPECTED_PACKAGE_NAME)
    })

    test('should generate the correct directory structure with common and wallet-specific files', async () => {
      expect(await fileExists('package.json')).toBe(true)
      expect(await fileExists('index.js')).toBe(true)
      expect(await fileExists('bare.js')).toBe(true)
      expect(await fileExists('LICENSE')).toBe(true)
      expect(await fileExists('CHANGELOG.md')).toBe(true)
      expect(await fileExists('SECURITY.md')).toBe(true)
      expect(await fileExists('tsconfig.json')).toBe(true)
      expect(await fileExists('README.md')).toBe(true)
      expect(await fileExists('src/wallet-manager-stellar.js')).toBe(true)
      expect(await fileExists('src/wallet-account-stellar.js')).toBe(true)
      expect(await fileExists('src/wallet-account-read-only-stellar.js')).toBe(true)
      expect(await fileExists('types/index.d.ts')).toBe(true)
      expect(await fileExists('tests/wallet-manager-stellar.test.js')).toBe(true)
      expect(await fileExists('tests/wallet-account-stellar.test.js')).toBe(true)
      expect(await fileExists('tests/wallet-account-read-only-stellar.test.js')).toBe(true)
    })

    test('should replace all placeholders in the generated package.json', async () => {
      const pkg = await readGeneratedJson('package.json')

      expect(pkg.name).toBe(EXPECTED_PACKAGE_NAME)
      expect(pkg.description).toBe(EXPECTED_DESCRIPTION)
      expect(pkg.keywords).toContain('stellar')
      expect(pkg.dependencies['@tetherto/wdk-wallet']).toBe('^1.0.0-beta.26')
      expect(pkg.dependencies.bip39).toBe('^3.1.0')
    })

    test('should replace class name placeholders in the source files', async () => {
      const walletManager = await readGeneratedFile('src/wallet-manager-stellar.js')

      expect(walletManager).toContain('WalletAccountStellar')
      expect(walletManager).not.toContain('{{pascalCase NAME}}')
      expect(walletManager).not.toContain('{{NAME}}')
    })

    test('should include the copyright header with the current year in source files', async () => {
      const currentYear = new Date().getFullYear().toString()
      const walletManager = await readGeneratedFile('src/wallet-manager-stellar.js')

      expect(walletManager).toContain(`Copyright ${currentYear}`)
      expect(walletManager).toContain('Licensed under the Apache License, Version 2.0')
    })

    test('should export the wallet classes from the entry point', async () => {
      const index = await readGeneratedFile('index.js')

      expect(index).toContain('wallet-manager-stellar.js')
      expect(index).toContain('WalletAccountReadOnlyStellar')
      expect(index).toContain('WalletAccountStellar')
    })
  })

  describe('swap module', () => {
    const MODULE_NAME = 'jupiter'
    const BLOCKCHAIN = 'solana'
    const EXPECTED_PACKAGE_NAME = 'wdk-protocol-swap-jupiter-solana'
    const EXPECTED_DESCRIPTION = 'WDK module to make solana BIP-32 wallets interact with the jupiter swap protocol.'

    beforeEach(async () => {
      await createWdkModule({ type: 'swap', name: MODULE_NAME, blockchain: BLOCKCHAIN, git: false })
      outputDir = path.join(outputDir, EXPECTED_PACKAGE_NAME)
    })

    test('should generate the correct directory structure with protocol-specific files', async () => {
      expect(await fileExists('package.json')).toBe(true)
      expect(await fileExists('index.js')).toBe(true)
      expect(await fileExists('bare.js')).toBe(true)
      expect(await fileExists('src/jupiter-protocol-solana.js')).toBe(true)
      expect(await fileExists('types/index.d.ts')).toBe(true)
      expect(await fileExists('tests/jupiter-protocol-solana.test.js')).toBe(true)
      expect(await fileExists('CHANGELOG.md')).toBe(true)
      expect(await fileExists('SECURITY.md')).toBe(true)
    })

    test('should replace all placeholders in the generated package.json', async () => {
      const pkg = await readGeneratedJson('package.json')

      expect(pkg.name).toBe(EXPECTED_PACKAGE_NAME)
      expect(pkg.description).toBe(EXPECTED_DESCRIPTION)
      expect(pkg.keywords).toEqual(['wdk', 'protocol', 'swap', 'jupiter', 'solana'])
    })

    test('should replace class name placeholders in the protocol source file', async () => {
      const protocol = await readGeneratedFile('src/jupiter-protocol-solana.js')

      expect(protocol).toContain('class JupiterProtocolSolana')
      expect(protocol).not.toContain('{{pascalCase NAME}}')
    })
  })

  describe('bridge module', () => {
    const MODULE_NAME = 'wormhole'
    const BLOCKCHAIN = 'evm'
    const EXPECTED_PACKAGE_NAME = 'wdk-protocol-bridge-wormhole-evm'

    beforeEach(async () => {
      await createWdkModule({ type: 'bridge', name: MODULE_NAME, blockchain: BLOCKCHAIN, git: false })
      outputDir = path.join(outputDir, EXPECTED_PACKAGE_NAME)
    })

    test('should generate the bridge protocol with correct class name and description', async () => {
      const pkg = await readGeneratedJson('package.json')
      const protocol = await readGeneratedFile('src/wormhole-protocol-evm.js')

      expect(pkg.name).toBe(EXPECTED_PACKAGE_NAME)
      expect(pkg.description).toBe('WDK module to make evm BIP-32 wallets interact with the wormhole bridge protocol.')
      expect(protocol).toContain('class WormholeProtocolEvm')
    })
  })

  describe('lending module', () => {
    const MODULE_NAME = 'compound'
    const BLOCKCHAIN = 'evm'
    const EXPECTED_PACKAGE_NAME = 'wdk-protocol-lending-compound-evm'

    beforeEach(async () => {
      await createWdkModule({ type: 'lending', name: MODULE_NAME, blockchain: BLOCKCHAIN, git: false })
      outputDir = path.join(outputDir, EXPECTED_PACKAGE_NAME)
    })

    test('should generate the lending protocol with correct class name and description', async () => {
      const pkg = await readGeneratedJson('package.json')
      const protocol = await readGeneratedFile('src/compound-protocol-evm.js')

      expect(pkg.name).toBe(EXPECTED_PACKAGE_NAME)
      expect(pkg.description).toBe('WDK module to make evm BIP-32 wallets interact with the compound lending protocol.')
      expect(protocol).toContain('class CompoundProtocolEvm')
    })
  })

  describe('fiat module', () => {
    const MODULE_NAME = 'moonpay'
    const EXPECTED_PACKAGE_NAME = 'wdk-protocol-fiat-moonpay'
    const EXPECTED_DESCRIPTION = 'WDK module to interact with the moonpay fiat provider.'

    beforeEach(async () => {
      await createWdkModule({ type: 'fiat', name: MODULE_NAME, git: false })
      outputDir = path.join(outputDir, EXPECTED_PACKAGE_NAME)
    })

    test('should generate the fiat provider without a blockchain keyword', async () => {
      const pkg = await readGeneratedJson('package.json')

      expect(pkg.name).toBe(EXPECTED_PACKAGE_NAME)
      expect(pkg.description).toBe(EXPECTED_DESCRIPTION)
      expect(pkg.keywords).toEqual(['wdk', 'protocol', 'fiat', 'moonpay'])
    })

    test('should generate the fiat provider with correct class name', async () => {
      const provider = await readGeneratedFile('src/moonpay-protocol.js')

      expect(provider).toContain('class MoonpayProtocol')
      expect(provider).not.toContain('{{pascalCase NAME}}')
    })
  })

  describe('swidge module', () => {
    const MODULE_NAME = 'lifi'
    const EXPECTED_PACKAGE_NAME = 'wdk-protocol-swidge-lifi'
    const EXPECTED_DESCRIPTION = 'WDK module to perform cross-chain swaps via the lifi protocol.'

    beforeEach(async () => {
      await createWdkModule({ type: 'swidge', name: MODULE_NAME, git: false })
      outputDir = path.join(outputDir, EXPECTED_PACKAGE_NAME)
    })

    test('should generate the swidge protocol without a blockchain keyword', async () => {
      const pkg = await readGeneratedJson('package.json')

      expect(pkg.name).toBe(EXPECTED_PACKAGE_NAME)
      expect(pkg.description).toBe(EXPECTED_DESCRIPTION)
      expect(pkg.keywords).toEqual(['wdk', 'protocol', 'swidge', 'lifi'])
    })

    test('should generate the swidge protocol with correct class name', async () => {
      const protocol = await readGeneratedFile('src/lifi-protocol.js')

      expect(protocol).toContain('class LifiProtocol')
      expect(protocol).not.toContain('{{pascalCase NAME}}')
    })

    test('should include all swidge method stubs', async () => {
      const protocol = await readGeneratedFile('src/lifi-protocol.js')

      expect(protocol).toContain('async quoteSwidge (options)')
      expect(protocol).toContain('async swidge (options, config)')
      expect(protocol).toContain('async getSwidgeStatus (id, options)')
      expect(protocol).toContain('async getSupportedChains ()')
      expect(protocol).toContain('async getSupportedTokens (options)')
    })

    test('should not stub swap/quoteSwap/bridge/quoteBridge since they are inherited from the base class', async () => {
      const protocol = await readGeneratedFile('src/lifi-protocol.js')

      expect(protocol).not.toMatch(/^\s*async swap /m)
      expect(protocol).not.toMatch(/^\s*async quoteSwap /m)
      expect(protocol).not.toMatch(/^\s*async bridge /m)
      expect(protocol).not.toMatch(/^\s*async quoteBridge /m)
    })
  })

  describe('sda module', () => {
    const MODULE_NAME = 'rhino'
    const EXPECTED_PACKAGE_NAME = 'wdk-protocol-sda-rhino'
    const EXPECTED_DESCRIPTION = 'WDK module to convert and deliver deposits to USDT via the rhino smart deposit address provider.'

    beforeEach(async () => {
      await createWdkModule({ type: 'sda', name: MODULE_NAME, git: false })
      outputDir = path.join(outputDir, EXPECTED_PACKAGE_NAME)
    })

    test('should generate the sda protocol without a blockchain keyword', async () => {
      const pkg = await readGeneratedJson('package.json')

      expect(pkg.name).toBe(EXPECTED_PACKAGE_NAME)
      expect(pkg.description).toBe(EXPECTED_DESCRIPTION)
      expect(pkg.keywords).toEqual(['wdk', 'protocol', 'sda', 'rhino'])
    })

    test('should generate the sda protocol with correct class name', async () => {
      const protocol = await readGeneratedFile('src/rhino-protocol.js')

      expect(protocol).toContain('class RhinoProtocol')
      expect(protocol).not.toContain('{{pascalCase NAME}}')
    })

    test('should include all sda method stubs', async () => {
      const protocol = await readGeneratedFile('src/rhino-protocol.js')

      expect(protocol).toContain('async getSupportedRoutes (options)')
      expect(protocol).toContain('async createDepositAddress (options)')
      expect(protocol).toContain('async quoteDeposit (options)')
      expect(protocol).toContain('async deriveDepositAddress (options)')
      expect(protocol).toContain('async getDepositAddress (id)')
      expect(protocol).toContain('async renewDepositAddress (id)')
      expect(protocol).toContain('async getTransfers (address, options)')
      expect(protocol).toContain('async getTransfersByRecipient (destinationChain, recipient, options)')
      expect(protocol).toContain('async getTransfer (id)')
      expect(protocol).toContain('async recoverDepositAddress (options)')
      expect(protocol).toContain('async disableDepositAddress (id)')
    })
  })

  describe('wallet module with a variant', () => {
    beforeEach(async () => {
      await createWdkModule({ type: 'wallet', name: 'evm', variant: 'railgun', git: false })
      outputDir = path.join(outputDir, 'wdk-wallet-evm-railgun')
    })

    test('should include the variant in the package, file and class names', async () => {
      const pkg = await readGeneratedJson('package.json')
      expect(pkg.name).toBe('wdk-wallet-evm-railgun')

      expect(await fileExists('src/wallet-manager-evm-railgun.js')).toBe(true)
      expect(await fileExists('src/wallet-account-evm-railgun.js')).toBe(true)
      expect(await fileExists('src/wallet-account-read-only-evm-railgun.js')).toBe(true)

      const manager = await readGeneratedFile('src/wallet-manager-evm-railgun.js')
      expect(manager).toContain('class WalletManagerEvmRailgun')
    })
  })

  describe('scoped module', () => {
    const MODULE_NAME = 'stellar'
    const SCOPE = '@tetherto'
    const EXPECTED_DIR_NAME = 'wdk-wallet-stellar'
    const EXPECTED_PACKAGE_NAME = '@tetherto/wdk-wallet-stellar'

    beforeEach(async () => {
      await createWdkModule({ type: 'wallet', name: MODULE_NAME, scope: SCOPE, git: false })
      outputDir = path.join(outputDir, EXPECTED_DIR_NAME)
    })

    test('should set the scoped package name in package.json without scope in the directory name', async () => {
      const pkg = await readGeneratedJson('package.json')

      expect(pkg.name).toBe(EXPECTED_PACKAGE_NAME)
      expect(await fileExists('../' + EXPECTED_DIR_NAME)).toBe(true)
    })
  })

  describe('git initialization', () => {
    test('should initialize a git repository with an initial commit when git is enabled', async () => {
      await createWdkModule({ type: 'wallet', name: 'gittest', git: true })
      const moduleDir = path.join(outputDir, 'wdk-wallet-gittest')

      expect(await fileExists('wdk-wallet-gittest/.git')).toBe(true)

      const HEAD = await fs.readFile(path.join(moduleDir, '.git', 'HEAD'), 'utf-8')
      expect(HEAD).toContain('refs/heads/')
    })

    test('should not create a .git directory when git is disabled', async () => {
      await createWdkModule({ type: 'wallet', name: 'nogittest', git: false })

      expect(await fileExists('wdk-wallet-nogittest/.git')).toBe(false)
    })
  })

  describe('common files', () => {
    beforeEach(async () => {
      await createWdkModule({ type: 'swap', name: 'jupiter', blockchain: 'solana', git: false })
      outputDir = path.join(outputDir, 'wdk-protocol-swap-jupiter-solana')
    })

    test('should name the package in the changelog and the security policy', async () => {
      const changelog = await readGeneratedFile('CHANGELOG.md')
      const security = await readGeneratedFile('SECURITY.md')

      expect(changelog).toContain('`wdk-protocol-swap-jupiter-solana`')
      expect(changelog).toContain('## [Unreleased]')
      expect(security).toContain('`wdk-protocol-swap-jupiter-solana`')
    })

    test('should publish with npm trusted publishing instead of a token', async () => {
      const workflow = await readGeneratedFile('.github/workflows/publish.yml')

      expect(workflow).toContain('id-token: write')
      expect(workflow).not.toContain('NODE_AUTH_TOKEN')
    })
  })

  describe('placeholder completeness', () => {
    beforeEach(async () => {
      await createWdkModule({ type: 'swap', name: 'jupiter', blockchain: 'solana', git: false })
      outputDir = path.join(outputDir, 'wdk-protocol-swap-jupiter-solana')
    })

    test('should not leave any unreplaced placeholders in any generated file', async () => {
      const PLACEHOLDER_PATTERN = /\{\{[A-Z_]+\}\}/

      const files = await getAllTextFiles(outputDir)
      const violations = []

      for (const file of files) {
        const content = await fs.readFile(file, 'utf-8')
        const match = content.match(PLACEHOLDER_PATTERN)
        if (match) {
          violations.push({ file: path.relative(outputDir, file), placeholder: match[0] })
        }
      }

      expect(violations).toEqual([])
    })
  })
})
