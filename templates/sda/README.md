# {{PACKAGE_NAME}}

{{DESCRIPTION}}

A Smart Deposit Address (SDA) module: the provider issues a deposit address, the
user sends a supported stablecoin (or native token) from any supported source
chain, and the provider converts it and delivers the destination asset (e.g.
USDT) to the destination chain and address.

> **Customizing this module:** describe {{NAME}}'s custody model (self-custodial vs
> trusted-operator), activation lifecycle (live on creation, activation-required, or
> ttl), and how routes are discovered (all at once vs per source/destination chain
> pair). Delete any optional method {{NAME}} does not implement — the base class
> throws `UnsupportedOperationError` for those.

## Installation

```bash
npm install {{PACKAGE_NAME}}
```

## Usage

```javascript
import {{pascalCase NAME}}Protocol from '{{PACKAGE_NAME}}'

// Create the SDA protocol (account is optional; its address is the default destination)
const sda = new {{pascalCase NAME}}Protocol(account, { apiKey: '...' })

// Discover supported routes (source chains, input tokens, output assets, limits)
const routes = await sda.getSupportedRoutes({ outputAsset: 'USDT' })

// Optionally fetch a non-binding quote before funding the address
// (throws UnsupportedOperationError if the provider does not support quoting)
const quote = await sda.quoteDeposit({
  sourceChain: 'arbitrum',
  inputToken: 'USDC',
  destinationChain: 'polygon',
  outputAsset: 'USDT',
  inputAmount: 1000000n
})

console.log('Quote:', quote)

// Create a deposit address for the user to send funds to
// (returns one descriptor per distinct address; single-address providers return a one-element array)
const [deposit] = await sda.createDepositAddress({
  sourceChains: ['arbitrum'],
  destinationChain: 'polygon',
  outputAsset: 'USDT',
  destinationAddress: '0x...'
})

console.log('Send funds to:', deposit.address)

// Track deposits observed at the address
const transfers = await sda.getTransfers(deposit.address)
console.log('Transfers:', transfers)
```

## API Reference

### {{pascalCase NAME}}Protocol

#### Constructor

```javascript
new {{pascalCase NAME}}Protocol(account?, config?)
```

- `account` - Wallet account (optional; its address is the default delivery destination)
- `config` - Protocol configuration (optional)
  - `apiUrl` - Overrides the provider's API base URL (optional)
  - `apiKey` - The provider API key, when required (optional)

#### Required methods

- `getSupportedRoutes(options?)` - List supported routes, input tokens and limits
- `createDepositAddress(options)` - Create a deposit address and its descriptor

#### Optional methods

Delete any your provider does not implement — the base class throws
`UnsupportedOperationError` for those.

- `quoteDeposit(options)` - Fetch a non-binding deposit quote
- `deriveDepositAddress(options)` - Derive a deposit address client-side
- `getDepositAddress(id)` - Look up an existing deposit address
- `renewDepositAddress(id)` - Refresh a time-limited address's activation
- `getTransfers(address, options?)` - List deposits seen at an address
- `getTransfersByRecipient(destinationChain, recipient, options?)` - List transfers by recipient
- `getTransfer(id)` - Retrieve a single transfer
- `recoverDepositAddress(options)` - Re-index or reactivate an undetected deposit/address
- `disableDepositAddress(id)` - Disable a deposit address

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
