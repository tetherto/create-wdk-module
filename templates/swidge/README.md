# {{PACKAGE_NAME}}

{{DESCRIPTION}}

## Installation

```bash
npm install {{PACKAGE_NAME}}
```

## Usage

```javascript
import {{pascalCase NAME}}Protocol from '{{PACKAGE_NAME}}'

// Create swidge protocol (account is optional for quotes)
const swidgeProtocol = new {{pascalCase NAME}}Protocol()

// Discover supported chains and tokens
const chains = await swidgeProtocol.getSupportedChains()
const tokens = await swidgeProtocol.getSupportedTokens({ fromChain: 1 })

// Get a cross-chain swap quote
const quote = await swidgeProtocol.quoteSwidge({
  fromToken: 'USDT',
  toToken: 'USDC',
  toChain: 137,
  fromTokenAmount: 1000000n
})

console.log('Quote:', quote)

// Execute the cross-chain swap
const result = await swidgeProtocol.swidge({
  fromToken: 'USDT',
  toToken: 'USDC',
  toChain: 137,
  fromTokenAmount: 1000000n,
  recipient: '0x...'
})

console.log('Swidge result:', result)

// Track operation status
const status = await swidgeProtocol.getSwidgeStatus(result.id)
console.log('Status:', status)

// Bridge a token to another chain
const bridgeResult = await swidgeProtocol.bridge({
  token: '0x...',
  targetChain: 'polygon',
  amount: 1000000n,
  recipient: '0x...'
})

console.log('Bridge result:', bridgeResult)
```

## API Reference

### {{pascalCase NAME}}Protocol

#### Constructor

```javascript
new {{pascalCase NAME}}Protocol(account?, config?)
```

- `account` - Wallet account (optional, used for default recipient/refund addresses)
- `config` - Protocol configuration (optional)
  - `defaultSlippage` - Default slippage tolerance as a decimal, e.g. `0.01` for 1% (optional)

#### Methods

- `quoteSwidge(options)` - Get a cross-chain swap quote
- `swidge(options, config?)` - Execute a cross-chain swap
- `getSwidgeStatus(id, options?)` - Get operation status
- `getSupportedChains()` - List supported chains
- `getSupportedTokens(options?)` - List supported tokens

#### Inherited from SwidgeProtocol

- `swap(options)` - Swap tokens (delegates to `swidge`)
- `quoteSwap(options)` - Get a swap quote (delegates to `quoteSwidge`)
- `bridge(options)` - Bridge a token to a different blockchain (delegates to `swidge`)
- `quoteBridge(options)` - Get a bridge quote (delegates to `quoteSwidge`)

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
