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

// Create lending protocol
const lendingProtocol = new {{pascalCase NAME}}Protocol{{pascalCase BLOCKCHAIN}}(account)

// Supply tokens
const supplyResult = await lendingProtocol.supply({
  token: 'USDT_ADDRESS',
  amount: 1000000n
})

// Borrow tokens
const borrowResult = await lendingProtocol.borrow({
  token: 'USDC_ADDRESS',
  amount: 500000n
})

// Repay borrowed tokens
const repayResult = await lendingProtocol.repay({
  token: 'USDC_ADDRESS',
  amount: 500000n
})

// Withdraw supplied tokens
const withdrawResult = await lendingProtocol.withdraw({
  token: 'USDT_ADDRESS',
  amount: 1000000n
})
```

## API Reference

### {{pascalCase NAME}}Protocol{{pascalCase BLOCKCHAIN}}

#### Constructor

```javascript
new {{pascalCase NAME}}Protocol{{pascalCase BLOCKCHAIN}}(account, config?)
```

- `account` - Wallet account (full or read-only)

#### Methods

- `supply(options)` - Supply tokens to the pool
- `quoteSupply(options)` - Get quote for supply
- `withdraw(options)` - Withdraw tokens from the pool
- `quoteWithdraw(options)` - Get quote for withdrawal
- `borrow(options)` - Borrow tokens
- `quoteBorrow(options)` - Get quote for borrowing
- `repay(options)` - Repay borrowed tokens
- `quoteRepay(options)` - Get quote for repayment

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
