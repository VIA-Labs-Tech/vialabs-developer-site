---
sidebar_position: 3
sidebar_label: How viakit Works
title: How viakit Works
description: How viakit handles wallets, balances, quotes and transfers, from the first click to delivery.
---

# How viakit Works

viakit has **one core that holds all the state**, and everything else plugs into it. This page explains what the core does for you, so you know what to expect when you build on it.

---

## The Layers

```mermaid
flowchart TB
    APP[Your app] -->|widgets, components, hooks| REACT["@viakit/react<br/>the UI"]
    REACT --> CORE["@viakit/core<br/>wallets, balances, quotes, transfers"]
    CORE --> CHAINS["Chain packages<br/>EVM, Cardano, Midnight, Stellar"]
    CORE --> BRIDGES["Bridges<br/>direct transfers, VIA Router"]
```

- **Chain packages** know one chain family: its wallets, addresses, balances and how to sign and confirm a transaction
- **Bridges** know routes: what can go where, what it costs, what to sign and whether it has arrived. In viakit, a bridge is a plug-in for the core. VIA itself is the messaging protocol underneath
- **The core** joins them. It has no chain or bridge code of its own
- **React** only shows what the core holds. Anything the widgets do, your own code can do too

### State lives in stores

Each part of the core is a store: `core.wallets`, `core.balances`, `core.bridge`, `core.transfers` and a few more. You read a store, subscribe to it, and call actions on it. The React hooks are thin wrappers around these stores.

---

## Wallets

### Finding them

Each chain package looks for its own wallets in the page. The core groups them by family, and the connect list shows what is installed, followed by wallets the user could install.

### Connecting

- Several wallets can be connected at once, including several of one family
- A wallet in the browser has 30 seconds to answer
- A phone wallet shows a QR code, and waits until the user approves or cancels

### The preferred wallet

With more than one wallet in a family, one of them is **preferred** and marked with a star. It is the wallet that sends, and the default recipient on its own chains. The first wallet connected gets the star, and the user can move it.

### After a reload

Wallets that were connected come back on their own, without a popup. A wallet that can't come back silently is listed under **Reconnect**, one click away.

:::note
Some extensions serve several chains but connect to one at a time. 1AM covers Cardano and Midnight this way: while it is connected on one, it is not offered on the other.
:::

---

## Balances

The core reads the balance of every token it knows, for every connected wallet:

- when a wallet connects or changes account
- every 30 seconds, while something on the page shows balances and the tab is visible
- after a transfer is sent, and again when it is delivered

"Every token it knows" means each chain's own coin, the tokens your bridges move, and any you list in [`createCore({ tokens })`](/docs/viakit/core-api#createcore).

If a read fails, the last known value stays. A balance that was never read is shown as a dash, not as zero.

---

## Quotes

### From a selection to a price

1. The user picks two tokens and types an amount
2. The core fills in the sender and the recipient from the preferred wallets
3. After a short pause in typing, it asks every bridge that has a route
4. Quotes are listed with the best one first: usable quotes before blocked ones, then by the amount received

While new quotes load, the previous ones stay on screen. Quotes expire, and the core replaces them in time. If the tab stays hidden for five minutes it stops asking, and catches up when the user returns.

### Blockers

When something is in the way, the core says what, as a list of **blockers**: no wallet connected, amount too high, wrong network and so on. An empty list means the transfer can be sent. The bridge button uses the first blocker as its label.

### The price is checked again when you submit

A quote on screen can be up to two minutes old, so `submit()` always asks the bridge for a fresh one first.

- Same price: the transfer starts
- Different price: nothing is signed, and the user is asked to accept the new price

Only exact amounts count as a change. A network fee is an estimate and never triggers the question.

---

## Transfers

### The stages

```mermaid
flowchart TB
    S[submit] --> R[running]
    R -->|confirmed on the source chain| A[awaiting-delivery]
    A -->|VIA delivers| D[delivered]
```

| Status              | Meaning                                                          |
| ------------------- | ---------------------------------------------------------------- |
| `running`           | The wallet is signing, or the source chain is confirming         |
| `awaiting-delivery` | It is sent. VIA is signing and delivering it                     |
| `delivered`         | It arrived                                                       |
| `needs-action`      | The bridge needs the user to do something. The message says what |
| `failed`            | It stopped. The error says why, and the user can try again       |

### Never sent twice

A transfer is saved in the browser after every change, and a transaction's reference is saved the moment it exists. So after a reload, a crash or a lost connection, the core knows what already went out.

**Try again** continues from there. A transaction that was already sent is only confirmed, never sent again.

There is one case the core can't decide alone: the page closed while the wallet was signing, and the chain can't tell whether it went out. The transfer then fails with `MAYBE_SENT`, and the user has to check their wallet before it can be retried.

### Good to know

- A wallet sends one transfer at a time. Once it is sent, the next one can start
- Two tabs of your app share the same transfers, and only one tab works on each
- The last 200 transfers are kept as history, separately for testnet and mainnet
- The network can't be switched while a transfer is being signed or sent

---

## Testnet and Mainnet

The core runs on one network at a time. Switching replaces the chains, wallets, balances and transfers with those of the other network. Saved wallets of that network reconnect by themselves, and nothing from the two networks is ever mixed.

---

## Related

- [Core API](/docs/viakit/core-api) — every store and action
- [Errors & Blockers](/docs/viakit/errors-and-blockers) — what each code means
- [Technology Overview](/docs/general/technology-overview) — how VIA signs and delivers a message
