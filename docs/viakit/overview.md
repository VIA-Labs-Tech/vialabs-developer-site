---
sidebar_position: 1
sidebar_label: Overview
title: viakit Overview
description: viakit is the TypeScript and React kit for adding cross-chain token transfers to your app — wallets, balances, quotes, transfers and delivery tracking.
---

# viakit Overview

viakit is the **front-end kit for token bridges built on VIA**. It connects wallets, reads balances, gets quotes, sends transfers and follows them until they arrive, on EVM chains, Cardano and Midnight, through one API.

Use the ready-made React widgets, build your own UI from the components and hooks, or leave React out and use the core on its own.

```tsx
<CoreProvider core={core}>
  <Header />
  <BridgeWidget />
</CoreProvider>
```

To see viakit running, open [AnyToAny](https://anytoany.xyz/), a testnet app built with it.

:::tip In a hurry?
The [Quickstart](/docs/viakit/quickstart) goes from an empty folder to a delivered testnet transfer.
:::

---

## viakit or the Contracts?

They cover two different halves of a cross-chain app. VIA's contracts move the message on chain. viakit is the part your users see: it runs in their browser, asks their wallet to sign, and follows the transfer until VIA delivers it.

```mermaid
flowchart TB
    SITE["Your website, with viakit"] -->|asks to sign| WALLET["The user's wallet"]
    WALLET -->|sends the transaction| SRC["Contract on the source chain"]
    SRC -->|message| VIA["VIA signs and delivers"]
    VIA --> DST["Contract on the destination chain"]
    VIA -.->|delivery status| SITE
```

| You want to | Use |
|---|---|
| Write contracts that send and receive messages | [ViaIntegrationV1](/docs/general/contract-source), starting with [Hello World](/docs/examples/hello-world) |
| Let users bridge tokens from your website | viakit (`@viakit/*`) |
| Only read chains and connect wallets, with no bridge | viakit [as a wallet kit](/docs/viakit/wallet-kit) |
| Launch your own cross-chain token with its own bridge page | Both: deploy the contracts, then [add your token to viakit](/docs/viakit/bridges-and-tokens#add-your-own-token) |

---

## Packages

Install only what your app uses. A chain family is a group of chains that share wallets and addresses: EVM, Cardano, Midnight or Stellar. A family you don't add is never bundled.

| Package | What it does | You need it |
|---|---|---|
| `@viakit/core` | Wallets, balances, quotes and transfers. No UI | Always |
| `@viakit/react` | Provider, widgets, components, hooks and themes | For a React UI |
| `@viakit/bridge-vialabs` | Transfers of the built-in tokens and your own, and the VIA Router | To bridge |
| `@viakit/chain-evm` | EVM chains and wallets | For EVM |
| `@viakit/chain-cardano` | Cardano and its wallets | For Cardano |
| `@viakit/chain-midnight` | Midnight and its wallets | For Midnight |
| `@viakit/chain-stellar` | Stellar wallets and balances. No bridging yet | For Stellar balances |
| `@viakit/walletconnect` | Phone wallets over WalletConnect | Optional |
| `@viakit/vite` | Vite plugin with the setup Cardano and Midnight need | With Cardano or Midnight |
| `@viakit/types` | The TypeScript types every package shares | When you import a type by name |

The packages are on npm, starting with [`@viakit/core`](https://www.npmjs.com/package/@viakit/core).

---

## Built-in Tokens and Routes

These tokens are built in. They work as soon as you load their chains.

### Testnet

| Token | Route | Typical time |
|---|---|---|
| USDC | Avalanche Fuji ↔ PandaSea Testnet | About 3 minutes |
| USDC | Base Sepolia ↔ Upside Testnet | About 3 minutes |
| USDC | Arbitrum Sepolia ↔ LitVM LiteForge | About 3 minutes |

The [VIA Router](/docs/viakit/bridges-and-tokens#via-router) adds more token pairs between testnets.

### Mainnet

| Token | Route | Typical time |
|---|---|---|
| USDC | Avalanche ↔ PandaSea | About 3 minutes |
| USDC | Base ↔ Upside | About 3 minutes |
| USDM | Cardano → Midnight | About 50 minutes |
| USDM | Midnight → Cardano | About 25 minutes |

A USDM transfer is limited to 750 USDM. On Midnight the token is shown as mUSDM.

:::note
VIA itself supports 150+ chains. viakit loads 62 EVM chains, so wallets connect and balances show on all of them, and you can [add any other EVM chain](/docs/viakit/chains/evm#add-a-chain). A chain needs a token deployment or a router before anything can be bridged there.
:::

---

## Requirements

- [Vite](https://vite.dev/) 8.1 or later. The current release relies on Vite to load its logos, so other bundlers are not supported yet
- React 18 or 19, if you use `@viakit/react`
- Node.js 22.12 or later
- Before you launch on your own domain, VIA has to allow that domain for delivery tracking and the VIA Router. Development on `localhost:5173` and `localhost:3000` works without it. See [API Access](/docs/viakit/going-live#api-access)

## License

viakit is published by VIA Labs under the [PolyForm Shield 1.0.0](https://polyformproject.org/licenses/shield/1.0.0) license. To ask whether your project fits it, reach us on [Discord](https://discord.gg/h4rBhukkWz).

---

## Find Your Way

**Guides**

- [Quickstart](/docs/viakit/quickstart) — a working testnet bridge
- [How viakit Works](/docs/viakit/how-it-works) — wallets, balances, quotes and transfers, explained
- [Chains & Wallets](/docs/viakit/chains-and-wallets) — set up EVM, Cardano, Midnight and phone wallets
- [Bridges & Tokens](/docs/viakit/bridges-and-tokens) — direct transfers, the VIA Router and your own token
- [UI & Theming](/docs/viakit/ui-and-theming) — widgets, your own layout, themes
- [Recipes](/docs/viakit/recipes) — short answers to common jobs
- [Use as a Wallet Kit](/docs/viakit/wallet-kit) — read chains, connect wallets, sign and send, without bridging
- [Without React](/docs/viakit/without-react) — the core on its own
- [Going Live](/docs/viakit/going-live) — API access, keys, troubleshooting

**Reference**

- [Hooks](/docs/viakit/hooks)
- [Components](/docs/viakit/components)
- [Core API](/docs/viakit/core-api)
- [Package Options](/docs/viakit/package-options)
- [Errors & Blockers](/docs/viakit/errors-and-blockers)
