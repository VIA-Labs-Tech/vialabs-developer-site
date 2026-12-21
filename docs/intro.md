---
sidebar_position: 1
slug: /
---

# Get Started

VIA Labs provides **cross-chain smart contract messaging** across 150+ chains. Inherit one contract, override one function, send messages between chains.

## Start Building

A cross-chain app has two halves: the contracts on each chain, and the front end your users see. Start with the half you are building.

| You are building | Start here |
|---|---|
| Contracts that send and receive messages between chains | [Build the Contracts](#build-the-contracts) |
| A website where users connect a wallet and move tokens | [Build the Front End](#build-the-front-end) |

## Build the Contracts

Pick your VM. Each has its own integration model.

### EVM

**[Hello World](/docs/examples/hello-world)** — Send your first cross-chain message in under 30 lines of Solidity. Start here.

More patterns:

- **[Burn & Mint Token](/docs/examples/burn-mint-token)** — Cross-chain ERC20 that burns on source, mints on destination
- **[Lock & Mint Token](/docs/examples/lock-mint-token)** — Lock tokens on source, mint a synthetic on destination
- **[Lock & Release Token](/docs/examples/lock-release-token)** — Lock tokens on one chain, release from a pool on another
- **[Private Oracle](/docs/examples/private-oracle)** — Connect any off-chain data source to smart contracts across chains

### Cardano

- **[Building on Cardano](/docs/examples/cardano/overview)** — How messaging works on Cardano: UTxOs, validators, and the VILR message format
- **[Integration Paths](/docs/examples/cardano/integration-paths)** — How a team gets a token live on Cardano with VIA

### Midnight

- **[Building on Midnight](/docs/examples/midnight/overview)** — The Compact client shape, endpoints, and the tested version set
- **[Integration Paths](/docs/examples/midnight/integration-paths)** — The two token patterns and what to prepare

### Stellar

- **[VIA on Stellar](/docs/examples/stellar/overview)** — What is live on Stellar, how a transfer works, and the rules behind what you see on chain
- **[Integration Paths](/docs/examples/stellar/integration-paths)** — How a team gets a token live on Stellar with VIA

### Transfer USDM

- **[Transfer USDM: Cardano ↔ Midnight](/docs/examples/guides/usdm-cardano-midnight)** — Transfer native USDM with one CLI, both directions, mainnet or testnet

## Build the Front End

**viakit** puts token transfers in your web app: wallets, quotes, sending and delivery tracking. It is a TypeScript and React kit that comes with tokens already set up, and you can add a token you deployed with the contracts above.

- **[viakit Overview](/docs/viakit/overview)** — What it does, its packages, and the tokens and routes that are built in
- **[viakit Quickstart](/docs/viakit/quickstart)** — From an empty React app to a delivered testnet transfer
- **[Add Your Own Token](/docs/viakit/bridges-and-tokens#add-your-own-token)** — Let users move a token you deployed with the VIA contracts

## How It Works (30 Seconds)

1. Your contract inherits `ViaIntegrationV1` and calls `messageSend()` to send data to another chain
2. VIA's signers verify and sign the message, and a relayer delivers it
3. Your contract on the destination chain receives it via `messageProcess()`

That's the entire integration on EVM. Cardano, Midnight, and Stellar follow the same message flow with their own mechanics — see [Building on Cardano](/docs/examples/cardano/overview), [Building on Midnight](/docs/examples/midnight/overview), and [VIA on Stellar](/docs/examples/stellar/overview). For the full architecture, see [Technology Overview](/docs/general/technology-overview).

For the same flow in plain language, with the security layers, fees, and delivery time, see [How VIA works](https://vialabs.tech/overview).

## Need Help?

- **[FAQ](/docs/general/faq)** — Common questions
- **[Troubleshooting](/docs/general/troubleshooting)** — Debugging tips
- **[GitHub](https://github.com/VIA-Labs-Tech)** — Code examples and starter repos
