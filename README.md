# create-wdk-module

Create modules for WDK (Wallet Development Kit) by Tether with a single command.

https://github.com/user-attachments/assets/e342eeef-1e45-4ac0-bd16-bb5cdd63d501

See the [Create WDK Module documentation](https://docs.wdk.tether.io/tools/create-wdk-module/).

## Quick Start

```bash
npx @tetherto/create-wdk-module@latest
```

Or with specific options:

```bash
# Create a wallet module
npx @tetherto/create-wdk-module@latest wallet stellar

# Create a wallet variant for a chain WDK already supports
npx @tetherto/create-wdk-module@latest wallet evm railgun

# Create a swap protocol module
npx @tetherto/create-wdk-module@latest swap jupiter solana

# Create with npm scope
npx @tetherto/create-wdk-module@latest wallet stellar --scope @myorg
```

## Module Types

| Type | Description | Example |
|------|-------------|---------|
| `wallet` | Blockchain wallet integration | `wdk-wallet-stellar` |
| `swap` | DEX/token swap protocol | `wdk-protocol-swap-jupiter-solana` |
| `bridge` | Cross-chain bridge protocol | `wdk-protocol-bridge-wormhole-evm` |
| `lending` | DeFi lending protocol | `wdk-protocol-lending-compound-evm` |
| `fiat` | Fiat on/off-ramp provider | `wdk-protocol-fiat-moonpay` |
| `swidge` | Cross-chain swap (swap + bridge) | `wdk-protocol-swidge-lifi` |
| `sda` | Smart deposit address provider | `wdk-protocol-sda-rhino` |

## Naming

| Type | Package name |
|------|--------------|
| `wallet` | `wdk-wallet-<chain>[-<variant>]` |
| `swap`, `bridge`, `lending` | `wdk-protocol-<type>-<name>-<chain>` |
| `fiat`, `swidge`, `sda` | `wdk-protocol-<type>-<name>` |

The CLI refuses names that are already used by an official WDK package (for example `wdk-wallet-evm` or `wdk-protocol-swap-velora-evm`), whatever the scope. To build on a chain WDK already supports, add a variant: `wallet evm railgun` creates `wdk-wallet-evm-railgun`. In interactive mode, the wallet variant prompt and the fiat, swidge and SDA name prompts ask again until the name is free. The check needs the npm registry; if it can't be reached, the CLI prints a warning and continues.

## CLI Options

| Option | Alias | Description | Default |
|--------|-------|-------------|---------|
| `[type]` | | Module type | (prompt) |
| `[name]` | | Module/protocol name | (prompt) |
| `[blockchain]` | | Target blockchain (swap, bridge, lending) or variant (wallet) | (prompt) |
| `--scope <scope>` | `-s` | npm scope (e.g., @myorg) | none |
| `--git` | | Initialize git repository | true |
| `--no-git` | | Skip git initialization | |
| `--yes` | `-y` | Skip prompts, use defaults | false |
| `--version` | `-v` | Show version | |
| `--help` | `-h` | Show help | |

## Interactive Mode

When run without arguments, the CLI guides you through the setup:

```bash
$ npx @tetherto/create-wdk-module@latest

  Create WDK Module

? What type of module do you want to create?
  > Wallet Module (blockchain wallet integration)
    Swap Module (DEX/token swap integration)
    Bridge Module (cross-chain bridging)
    Lending Module (DeFi lending protocol)
    Fiat Module (fiat on/off-ramp)
    Swidge Module (cross-chain swap)
    SDA Module (smart deposit address)

? What is the blockchain name? (e.g., "stellar", "solana")
  > stellar

? Wallet variant (leave empty for none, e.g., "railgun" for wdk-wallet-stellar-railgun):
  >

? npm scope (leave empty for none, e.g., @myorg):
  >

? Initialize git repository?
  > Yes

Creating wdk-wallet-stellar...

✓ Template files copied
✓ Initialized git repository

Success! Created wdk-wallet-stellar at ./wdk-wallet-stellar

Next steps:
  cd wdk-wallet-stellar
  npm install
  npm test

Documentation: https://docs.wdk.tether.io/tools/create-wdk-module/
```

## Generated Project Structure

### Wallet Module

```
wdk-wallet-stellar/
├── .github/
│   └── workflows/
│       └── build.yml
│       └── publish.yml
│   └── ISSUE_TEMPLATE/
│       └── general.md
│   └── PULL_REQUEST_TEMPLATE.md
├── src/
│   ├── wallet-manager-stellar.js
│   ├── wallet-account-stellar.js
│   └── wallet-account-read-only-stellar.js
├── tests/
│   └── wallet-manager-stellar.test.js
│   └── wallet-account-stellar.test.js
│   └── wallet-account-read-only-stellar.test.js
├── types/
│   └── index.d.ts
│   └── src/
│       └── wallet-manager-stellar.d.ts
│       └── wallet-account-stellar.d.ts
│       └── wallet-account-read-only-stellar.d.ts
├── .editorconfig
├── .gitignore
├── .npmignore
├── bare.js
├── CHANGELOG.md
├── index.js
├── LICENSE
├── package.json
├── README.md
├── SECURITY.md
└── tsconfig.json
```

### Protocol Modules

Protocol modules (swap, bridge, lending, fiat, swidge, sda) follow a similar structure with a single provider file:

```
wdk-protocol-swap-jupiter-solana/
├── src/
│   └── jupiter-protocol-solana.js
├── tests/
│   └── jupiter-protocol-solana.test.js
├── types/
│   └── index.d.ts
│   └── src/
│       └── jupiter-protocol-solana.d.ts
├── ...
```

## Publishing Generated Modules

Generated modules publish to npm from `.github/workflows/publish.yml` when you publish a GitHub release. The workflow uses [npm trusted publishing](https://docs.npmjs.com/trusted-publishers) (OIDC) instead of an `NPM_TOKEN` secret, so there is no long-lived token to store or rotate. Each generated `README.md` has a **Publishing** section with the one-time setup: add a `repository` field to `package.json`, publish the first version by hand, then add a trusted publisher on npmjs.com just before the next release.

## Development

```bash
# Clone the repository
git clone https://github.com/tetherto/create-wdk-module.git
cd create-wdk-module

# Install dependencies
npm install

# Run locally
npm start

# Run tests
npm test
```

## Resources

- [WDK Documentation](https://docs.wdk.tether.io/)
- [wdk-wallet](https://github.com/tetherto/wdk-wallet) - Base interfaces
- [wdk-wallet-solana](https://github.com/tetherto/wdk-wallet-solana) - Reference implementation

## License

Apache-2.0
