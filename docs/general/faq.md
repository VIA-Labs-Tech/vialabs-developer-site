---
title: "Frequently Asked Questions (FAQ)"
sidebar_position: 6
sidebar_label: "FAQ"
description: "Frequently asked questions about VIA Labs cross-chain messaging — getting started, gas fees, security, configuration, and troubleshooting."
keywords: [cross-chain, messaging, FAQ, VIA Labs, multi-chain, interoperability, cross-chain messaging, smart contract, blockchain]
---

import Head from '@docusaurus/Head';

<Head>
  <script type="application/ld+json">
    {JSON.stringify({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "What is VIA Labs?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "VIA Labs provides cross-chain communication infrastructure that enables direct smart contract messaging between blockchains. Your contract on one chain sends a message — data, value, instructions — and your contract on another chain receives and processes it."
          }
        },
        {
          "@type": "Question",
          "name": "How do I send a cross-chain message?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Copy the ViaIntegrationV1 base contract into your project, inherit from it, call messageSend() to send messages to other chains, and implement messageProcess() to handle incoming messages."
          }
        },
        {
          "@type": "Question",
          "name": "What programming languages does VIA Labs support?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "VIA Labs supports Solidity for EVM chains, Aiken for Cardano, Compact for Midnight, and Rust (Soroban) for Stellar."
          }
        },
        {
          "@type": "Question",
          "name": "Does VIA Labs have a front-end kit?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes. viakit is a TypeScript and React kit that puts token transfers in your web app: wallets, quotes, sending and delivery tracking. It works on EVM chains, Cardano and Midnight."
          }
        },
        {
          "@type": "Question",
          "name": "What license covers VIA's contracts?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "The contract files you copy from the docs are open source under the MIT License, so you can use them in commercial and closed-source projects. The license does not cover the VIA Gateway or viakit."
          }
        },
        {
          "@type": "Question",
          "name": "How many blockchain networks does VIA Labs support?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "VIA Labs supports 150+ public and private chains. The Supported Networks page lists gateway addresses and chain IDs."
          }
        },
        {
          "@type": "Question",
          "name": "How are cross-chain fees calculated?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "The sender pays for both source and destination chain gas in a single transaction on the source chain. There are no separate protocol fees — all costs are bundled into native gas. The one exception is Ethereum: contracts receiving messages on Ethereum must hold WETH to cover destination gas."
          }
        },
        {
          "@type": "Question",
          "name": "Are there any protocol fees for cross-chain messaging?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "No separate protocol fees. All costs are covered by the native gas you pay when sending a message. This includes both chain execution costs and network operational costs — a single, transparent fee with no hidden charges."
          }
        },
        {
          "@type": "Question",
          "name": "How long does a cross-chain message take?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "You decide. Each message sets how many block confirmations it waits for on its source chain. Transfers of value usually wait longer, because each new block makes earlier blocks harder to reverse. This comes from how blockchains finalize transactions, not from VIA. For example, USDM transfers between Cardano and Midnight wait 150 confirmations on Cardano and 180 on Midnight, which takes about 50 minutes from Cardano and about 20 minutes from Midnight. Chains with fast finality, such as Avalanche and Stellar, and data streams that can wait zero confirmations move faster. On mainnet, messages that wait zero or one confirmation typically arrive in about two minutes."
          }
        },
        {
          "@type": "Question",
          "name": "How are cross-chain messages validated and secured?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "VIA Labs uses a three-layer security model. All three layers validate messages the same way — each is an independent set of signers run by a different party: the VIA Layer by VIA Labs (enabled by default), the Chain Layer by chain-specific operators, and the Project Layer by the project's own team. Every layer is optional; a message executes only after every configured layer has signed it."
          }
        }
      ]
    })}
  </script>
</Head>

# FAQ

## Getting Started

### What is VIA Labs?

VIA Labs provides cross-chain communication infrastructure that enables direct smart contract messaging between blockchains. Your contract on one chain sends a message — data, value, instructions — and your contract on another chain receives and processes it.

### How do I send a cross-chain message?

1. Copy the VIA Labs base contract into your project (see [Contract Source](/docs/general/contract-source))
2. Inherit the `ViaIntegrationV1` base contract in your smart contract
3. Call `messageSend()` to send messages to other chains
4. Implement `messageProcess()` to handle incoming messages

See the [Hello World quickstart](/docs/examples/hello-world) for a complete walkthrough.

### What programming languages are supported?

VIA Labs supports **Solidity** for EVM chains, **Aiken** for Cardano, **Compact** for Midnight, and **Rust** (Soroban) for Stellar — see [Building on Cardano](/docs/examples/cardano/overview), [Building on Midnight](/docs/examples/midnight/overview), and [VIA on Stellar](/docs/examples/stellar/overview).

### Is there a front-end kit?

Yes. **viakit** is a TypeScript and React kit that puts token transfers in your web app: wallets, quotes, sending and delivery tracking. It works on EVM chains, Cardano and Midnight. Start with the [viakit Overview](/docs/viakit/overview) or the [viakit Quickstart](/docs/viakit/quickstart).

### What license covers VIA's contracts?

The contract files you copy from the docs are open source under the **MIT License**, so you can use them in commercial and closed-source projects. The license does not cover the VIA Gateway or viakit. See [License](/docs/general/contract-source#license).

### How many networks are supported?

VIA Labs supports **150+ public and private chains**. See [Supported Networks](/docs/general/supported-networks) for gateway addresses and chain IDs.

## Gas & Pricing

### How are cross-chain fees calculated?

The sender pays for both source and destination chain gas in a single transaction on the source chain. There are no separate protocol fees — all costs are bundled into native gas. See [Fees & Gas](/docs/general/fees-and-gas) for detailed breakdowns.

:::note Ethereum Exception
When receiving cross-chain messages **on Ethereum**, the developer's deployed contract must hold wrapped ETH (WETH) to cover destination gas costs. This is specific to Ethereum only — on all other chains, the source gas fees cover destination execution automatically.
:::

### Who pays for destination chain gas?

The sender pre-pays destination chain gas as part of the source chain transaction. Behind the scenes, the VIA protocol manages execution on the destination chain.

### Are there any protocol fees?

No separate protocol fees. All costs are covered by the native gas you pay when sending a message. This includes both chain execution costs and network operational costs — a single, transparent fee with no hidden charges.

## Configuration

### Can I send arbitrary data cross-chain?

Yes. The `messageSend()` function accepts any ABI-encoded payload. You can send tokens, NFT metadata, strings, structs, sensor data, oracle feeds, governance votes, or any data your application needs.

### Can I restrict which chains my contract communicates with?

Your contract can only communicate with contracts that you have explicitly deployed and configured. When you call `setMessageEndpoints()`, you define exactly which contract addresses on which chains are authorized to send and receive messages. No other contracts can interact with yours — cross-chain communication is restricted to the endpoints you configure.

### Do I need to deploy on every chain I want to communicate with?

You need a contract deployed on each chain you want to send messages to or receive messages from. Each deployment is configured to recognize its counterparts on other chains via `setMessageEndpoints()`.

## Security

### How are cross-chain messages validated and secured?

VIA Labs uses a three-layer security model. All three layers validate messages the same way — each is an independent set of signers. What differs is who runs them:

1. **VIA Layer** — signers run by VIA Labs (enabled by default)
2. **Chain Layer** — signers run by chain-specific operators
3. **Project Layer** — signers run by your own team

Every layer is optional and configuration-driven. A message executes on the destination chain only after every configured layer has signed it. See the [Technology Overview](/docs/general/technology-overview) for details.

### Has the protocol been audited?

Yes. Anastasia Labs, Firepan, and Hashlock audited VIA's contracts on EVM chains, Cardano, Midnight, and Stellar. See [Audits](/docs/general/audits) for every report.

## Troubleshooting

### How long does a cross-chain message take?

You decide. Each message sets how many block confirmations it waits for on its source chain. A confirmation is one new block added after the block that holds your transaction.

Transfers of value usually wait longer. Stablecoin and liquidity transfers often wait for many confirmations. Each new block makes the earlier ones harder to reverse. A longer wait lowers the risk that a transfer is undone. This comes from how blockchains finalize transactions, not from VIA.

For example, USDM transfers between Cardano and Midnight wait 150 confirmations on Cardano and 180 on Midnight. That takes about 50 minutes from Cardano and about 20 minutes from Midnight.

Other messages can move fast. Chains with fast finality, such as Avalanche and Stellar, make a block final within seconds. Liquidity can move between them without a long wait. Data streams, such as sensor readings or price updates, can wait zero confirmations. Each new value replaces the last one. If one value matters, you can check it on [VIA Scan](https://scan.vialabs.tech) before you act on it.

On mainnet, messages that wait zero or one confirmation typically arrive in about two minutes.

### My message hasn't arrived. What should I check?

1. Verify the source transaction was confirmed on-chain
2. Check that both contracts are configured with the appropriate chain IDs
3. Ensure the destination contract has the correct permissions set
4. Visit [Troubleshooting](/docs/general/troubleshooting) for debugging steps, or check your transaction on [VIA Scan](https://scan.vialabs.tech)

### Can a message fail on the destination chain?

Yes. If the destination contract reverts (e.g., due to a logic error, insufficient permissions, or an incorrect payload), the message will not be processed. Check your contract's `messageProcess()` implementation for potential revert conditions.
