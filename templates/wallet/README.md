# {{PACKAGE_NAME}}

{{DESCRIPTION}}

## Installation

```bash
npm install {{PACKAGE_NAME}}
```

## Usage

```javascript
import WalletManager{{pascalCase NAME}} from '{{PACKAGE_NAME}}'

// Create wallet from mnemonic
const wallet = new WalletManager{{pascalCase NAME}}('your twelve word mnemonic phrase here ...')

// Get an account
const account = await wallet.getAccount(0)

// Get the address
const address = await account.getAddress()
console.log('Address:', address)

// Get balance
const balance = await account.getBalance()
console.log('Balance:', balance)

// Sign a message
const signature = await account.sign('Hello, World!')
console.log('Signature:', signature)

// Clean up
wallet.dispose()
```

## API Reference

### WalletManager{{pascalCase NAME}}

#### Constructor

```javascript
new WalletManager{{pascalCase NAME}}(seed, config?)
```

- `seed` - BIP-39 mnemonic phrase or seed bytes
- `config` - Optional configuration object
  - `transferMaxFee` - Maximum allowed transaction fee

#### Methods

- `getAccount(index?)` - Get account at specified index (default: 0)
- `getAccountByPath(path)` - Get account at custom derivation path
- `getFeeRates()` - Get current network fee rates
- `dispose()` - Clean up and dispose all accounts

### WalletAccount{{pascalCase NAME}}

#### Properties

- `index` - Account index
- `path` - Full derivation path
- `keyPair` - Public and private key pair

#### Methods

- `getAddress()` - Get account address
- `getBalance()` - Get native token balance
- `getTokenBalance(tokenAddress)` - Get token balance
- `sendTransaction(tx)` - Send a transaction
- `transfer(options)` - Transfer tokens
- `sign(message)` - Sign a message
- `verify(message, signature)` - Verify a signature
- `toReadOnlyAccount()` - Create read-only copy
- `dispose()` - Clean up sensitive data

## Development

```bash
# Install dependencies
npm install

# Run tests
npm test

# Run linter
npm run lint
```

The type declarations in `types/` are maintained by hand. Update them whenever the public API in `src/` changes, and check them with the `wdk-review-dts` skill from [wdk-agent-skills](https://github.com/tetherto/wdk-agent-skills) (`npx skills add tetherto/wdk-agent-skills`).

## Publishing

Publishing a GitHub release runs `.github/workflows/publish.yml`, which publishes to npm with [trusted publishing](https://docs.npmjs.com/trusted-publishers), so no npm token is needed. One-time setup:

1. Add a `repository` field to `package.json` that matches the GitHub repository.
2. Publish the first version by hand: `npm publish --access public --tag latest`.
3. On npmjs.com, add a GitHub Actions trusted publisher to the package with workflow `publish.yml`, environment `npm-publish` and `npm publish` allowed. Publish a release within 2 days, or the trusted publisher expires.

## License

Apache-2.0
