# {{PACKAGE_NAME}}

{{DESCRIPTION}}

## Installation

```bash
npm install {{PACKAGE_NAME}}
```

## Usage

```javascript
import {{pascalCase NAME}}Protocol{{pascalCase BLOCKCHAIN}} from '{{PACKAGE_NAME}}'
import WalletManager{{pascalCase BLOCKCHAIN}} from '@tetherto/wdk-wallet-{{BLOCKCHAIN}}'

// Create wallet and get account
const wallet = new WalletManager{{pascalCase BLOCKCHAIN}}('your mnemonic...')
const account = await wallet.getAccount()

// Create swap protocol
const swapProtocol = new {{pascalCase NAME}}Protocol{{pascalCase BLOCKCHAIN}}(account)

// Get a quote
const quote = await swapProtocol.quoteSwap({
  tokenIn: 'TOKEN_A_ADDRESS',
  tokenOut: 'TOKEN_B_ADDRESS',
  tokenInAmount: 1000000n // amount in base units
})

console.log('Quote:', quote)

// Execute swap
const result = await swapProtocol.swap({
  tokenIn: 'TOKEN_A_ADDRESS',
  tokenOut: 'TOKEN_B_ADDRESS',
  tokenInAmount: 1000000n
})

console.log('Swap result:', result)
```

## API Reference

### {{pascalCase NAME}}Protocol{{pascalCase BLOCKCHAIN}}

#### Constructor

```javascript
new {{pascalCase NAME}}Protocol{{pascalCase BLOCKCHAIN}}(account, config?)
```

- `account` - Wallet account (full or read-only)
- `config` - Optional configuration
  - `swapMaxFee` - Maximum allowed swap fee

#### Methods

- `swap(options)` - Execute a token swap
- `quoteSwap(options)` - Get a quote for a swap

## Development

```bash
npm install
npm test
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
