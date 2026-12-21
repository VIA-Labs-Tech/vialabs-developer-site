---
sidebar_position: 13
sidebar_label: Errors & Blockers
title: viakit Errors & Blockers Reference
description: Every viakit error code and blocker, what it means, and what to tell the user.
---

# viakit Errors & Blockers Reference

viakit has two ways to say that something isn't right:

- A **blocker** is a reason the transfer can't be sent *yet*. It is normal state, like an empty amount, and it goes away when the user fixes it
- An **error** is something that *failed*. It has a `code` to act on and a `message` to show

The widgets handle both for you. You need this page when you build your own UI, or when you read your logs.

---

## Blockers

`blockers` on [`useBridge()`](/docs/viakit/hooks#usebridge) and `core.bridge` lists what is in the way, **in the order the user should fix it**. Show the first one. When the list is empty, the transfer can be sent.

```tsx
import { useBridge } from '@viakit/react'

export function SendButton() {
  const { blockers, submit, submitting } = useBridge()
  const [first] = blockers

  return (
    <button disabled={!!first || submitting} onClick={() => submit().catch(() => {})}>
      {first?.code === 'amount-missing' ? 'Enter an amount' : first ? 'Not ready yet' : 'Bridge'}
    </button>
  )
}
```

**The selection:**

| Code | What is missing | Also has |
|---|---|---|
| `select-from` | No source chain is picked | |
| `select-to` | No destination chain is picked | |
| `select-token` | A chain is picked, but no token | |
| `connect-wallet` | No connected wallet can send from `chain` | `chain` |
| `wrong-network` | The wallet has to switch to another network | `chain`, `session` |
| `recipient-missing` | No address on the destination chain | `chain` |
| `recipient-invalid` | That isn't an address on `chain` | `chain`, `message?` |
| `recipient-kind` | A real address, but this route can't deliver to it | `chain`, `kinds?`, `message?` |
| `amount-missing` | No amount | |
| `amount-invalid` | That isn't an amount, or it has too many decimals | |

**The quote:**

| Code | What is in the way | Also has |
|---|---|---|
| `no-route` | No bridge connects these two tokens | |
| `quoting` | Quotes are loading. `again` is `true` when old ones are still shown | `again` |
| `no-quote` | The bridges gave no quote. `message` says why | `message?` |
| `below-min` | Less than the smallest amount | `message`, `amount?` |
| `above-max` | More than the largest amount | `message`, `amount?` |
| `below-fee` | The amount doesn't cover the fee | `message`, `amount?` |
| `route-unavailable` | The route can't be used now, for example because it is paused | `message`, `amount?` |

**The balance:**

| Code | What is in the way | Also has |
|---|---|---|
| `insufficient-balance` | Not enough of `token`. `pays` names the costs it has to cover, and `sending` is `true` when it is also the token being sent | `token`, `pays`, `sending` |
| `insufficient-funds` | None of a token the wallet needs for its fee, such as DUST on Midnight | `token` |

:::note
A balance that isn't known yet never blocks. The wallet has the last word.
:::

---

## Handling Errors

Everything viakit throws is an `Error` with a `code`:

```ts
import { errorMessage, isCoreError } from '@viakit/core'
import type { Wallet } from '@viakit/types'
import { core } from './core'

export async function connect(wallet: Wallet): Promise<string | undefined> {
  try {
    await core.wallets.connect(wallet)
  } catch (error) {
    if (isCoreError(error) && error.code === 'USER_REJECTED') return undefined
    return errorMessage(error)
  }
}
```

**Where errors turn up:**

| Where | What you find there |
|---|---|
| The action you called | It rejects, as `connect()` above |
| `transfer.error` and `transfer:failed` | What went wrong after the transfer started, such as a declined signature |
| `core.on('error')` | Every rejected action, and problems in the background |

**Use `code` to decide, and show `message`.** Codes are stable. Messages are written for people and can change.

---

## Error Codes

### What the User Can Fix

#### `USER_REJECTED`

**When:** The user declined in the wallet, or cancelled.

**Show:** Nothing, or a quiet note. Let them try again.

#### `WALLET_NOT_CONNECTED`

**When:** No connected wallet fits the chain or the address.

**Show:** A connect button.

#### `WALLET_NOT_INSTALLED`

**When:** The wallet isn't in this browser.

**Show:** The wallet's install link.

#### `WRONG_ACCOUNT`

**When:** The wallet is on another account than the one that started the transfer.

**Show:** Ask them to switch back, then retry.

#### `WRONG_NETWORK`

**When:** The wallet is on another network, and didn't switch.

**Show:** Ask them to switch in the wallet.

#### `INSUFFICIENT_FUNDS`

**When:** Not enough to pay the amount or a fee.

**Show:** The message.

#### `INVALID_INPUT`

**When:** An amount or address isn't valid, or `submit()` was called while something is blocking.

**Show:** The message, next to the form.

#### `PRICE_CHANGED`

**When:** The quote moved between showing and sending.

**Show:** Both prices, and ask. Then call `acceptPriceChange()` or `cancelPriceChange()`. `BridgeButton` does this for you.

#### `MAYBE_SENT`

**When:** The wallet was asked to send, and viakit can't tell whether it did.

**Show:** Ask them to check the wallet's activity first. Only if nothing went out, call `retry(id, { force: true })`.

:::danger
Never force a retry on your own. If the first transaction did go out, the user pays twice.
:::

### What May Pass

#### `BUSY`

**When:** A submit is already running, or this wallet is sending another transfer. Also when you switch network in the middle of one.

**Show:** Ask them to finish the first one.

#### `NO_ROUTE`

**When:** No bridge can do this transfer.

**Show:** Suggest another amount or token.

#### `TIMEOUT`

**When:** A wallet, node or API didn't answer in time.

**Show:** A retry button.

#### `NETWORK_ERROR`

**When:** A node or API couldn't be reached.

**Show:** A retry button. If it happens often, use your own RPC. See [Keys](/docs/viakit/going-live#keys).

#### `TX_FAILED`

**When:** The transaction failed, or couldn't be built.

**Show:** The message, which has the reason, and a retry button.

### What You Have to Fix

#### `CONFIG_INVALID`

**When:** Something in your setup is wrong: an option, a key, or a missing provider.

**Fix:** Read the message. It names the option.

#### `CHAIN_NOT_LOADED`

**When:** Your code used a chain ID that isn't loaded.

**Fix:** Add its chain package, or the ID to `evm({ chains })`.

#### `UNSUPPORTED`

**When:** This wallet, chain or route can't do what was asked.

**Fix:** Offer another wallet or route.

#### `BAD_RESPONSE`

**When:** A wallet, node or API answered with something viakit can't read.

**Fix:** Retry. If it stays, check that your RPC or proxy returns the API's own answer and not an HTML page.

#### `UNKNOWN`

**When:** Nothing else fits.

**Fix:** Look at `error.cause`, which holds the original error.

---

## Related

- [Going Live & Troubleshooting](/docs/viakit/going-live) — fixes for common problems
- [How viakit Works](/docs/viakit/how-it-works) — what happens between submit and delivery
