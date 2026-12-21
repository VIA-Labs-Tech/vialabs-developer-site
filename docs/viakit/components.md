---
sidebar_position: 10
sidebar_label: Components
title: viakit Components Reference
description: Every widget, component and primitive in @viakit/react, what it does, and its props.
---

# viakit Components Reference

viakit's UI comes in three sizes. **Start with a widget**, and drop down a level when you need your own layout.

| Level | What it is | Import from |
|---|---|---|
| [Widgets](#widgets) | Finished features, such as a whole bridge | `@viakit/react` |
| [Components](#components)   | The parts widgets are made of. They read the core themselves | `@viakit/react` |
| [Primitives](#primitives) | Plain buttons, cards and inputs, with no wallet logic | `@viakit/react/primitives` |

Widgets and components need [`CoreProvider`](#coreprovider) above them. Components that share a form stay in step without any wiring: there is one bridge form per core.

Nearly all of them take a `className`, so the tables don't repeat it. The exceptions are the windows (`WalletDrawer`, `PairingModal`, `BridgeReview`, `ChainTokenModal`) and `TransferItem`. Props marked `?` are optional.

---

## `CoreProvider`

Gives everything below it the core, the theme and the shared windows: the wallet drawer, the transfer status, and the QR code for phone wallets.

| Prop | Type | Default | What it does |
|---|---|---|---|
| `core` | `Core` | Required | What `createCore()` returned |
| `theme?` | `string` | | Theme until the user picks one |
| `corners?` | `string` | | Corner style until the user picks one |
| `density?` | `string` | | Spacing until the user picks one |
| `icons?` | `object` | | Your own logos |
| `className?` | `string` | | Class of the element around your app |

The values for the look are in [UI & Theming](/docs/viakit/ui-and-theming).

---

## Widgets

### `BridgeWidget`

The whole bridge: wallets, chains, tokens, amount, routes, button and history.

| Prop | Type | Default | What it does |
|---|---|---|---|
| `from?`, `to?` | `number` | | Chain IDs picked at the start |
| `token?` | `string` | | Asset picked at the start, such as `"USDC"` |
| `chains?` | `number[]` | All | Only offer these chains |
| `tokens?` | `string[]` | All | Only offer these assets |
| `url?` | `boolean` | `false` | Keep the form in the page address |
| `onTransfer?` | `(transfer) => void` | | Called when a transfer starts, and on every update after |

```tsx
import { BridgeWidget } from '@viakit/react'

export function Bridge() {
  return <BridgeWidget from={43113} to={7770} token="USDC" url />
}
```

### `SwapWidget`

The same bridge as one compact card, with a review step before the wallet opens. Takes the props of `BridgeWidget`, plus `title?` (default `"Swap"`).

### `Header`

A top bar with your logo, the theme and network switches, and the wallet button. On a phone, the switches move into a menu.

| Prop | Type | Default | What it does |
|---|---|---|---|
| `logoProps?` | `Partial<LogoProps>` | | Props for the built-in [`Logo`](#layout) |
| `logo?` | `ReactNode` | | Your own logo element instead |
| `rightContent?` | `ReactNode` | | Extra content before the switches |
| `showThemeSwitcher?` | `boolean` | `true` | Show the theme switch |
| `showNetworkToggle?` | `boolean` | `true` | Show the mainnet / testnet switch |

### `Toaster`

Shows notifications for wallet and transfer events, and your own from [`useToast`](/docs/viakit/hooks#usetoast). Mount it once.

| Prop | Type | Default | What it does |
|---|---|---|---|
| `events?` | `string[]` | All | Only show these: `wallet:connected`, `wallet:disconnected`, `transfer:delivered`, `transfer:failed`, `error` |
| `duration?` | `number` | `3000` | Milliseconds a notification stays. Errors stay 2 seconds longer |

### `TransferTray`

Small chips for unfinished transfers, in the bottom-left corner. Click one to open its status. Mount it once.

### `TransferStatus`

The live progress of one transfer. `CoreProvider` already shows it in a window, which you open with [`useTransferView`](/docs/viakit/hooks#usetransferview). Use this one to place it in your own page.

| Prop | Type | What it does |
|---|---|---|
| `transferId` | `string` | The transfer to show |
| `onClose?` | `() => void` | Shows a button that closes it |

### `WalletDrawer` and `PairingModal`

The wallet panel and the QR code window. `CoreProvider` mounts both, so you rarely place them yourself. Open the drawer with [`useWalletDrawer`](/docs/viakit/hooks#usewalletdrawer).

---

## Components

### Build Your Own Form

These are the parts of `BridgeWidget` and `SwapWidget`. Put them in any layout, as shown in [Your Own Layout](/docs/viakit/ui-and-theming#level-2-your-own-layout).

| Component | What it does | Props |
|---|---|---|
| `TokenButton` | Opens the chain and token picker for one side | `side`, `chains?`, `tokens?`, `disabled?`, `variant?`, `radius?`, `defaultOpen?`, `open?`, `onOpenChange?` |
| `ChainTokenPicker` | One side in full: token, amount and balance | `side`, `chains?`, `tokens?`, `label?`, `disabled?` |
| `AmountInput` | The amount to send | `placeholder?`, `disabled?`, `autoFocus?` |
| `ReceiveAmount` | The amount that arrives, from the quote | |
| `FieldBalance` | The balance on one side | `side`, `chains?`, `tokens?` |
| `SourceWallet` | Which connected wallet sends | `placeholder?` |
| `RecipientInput` | Where it goes: a connected wallet or a typed address | `placeholder?` |
| `SwapChains` | Turns the form around | `icon?`, `iconGradient?` |
| `ClearButton` | Empties the form | `icon?`, `size?` |
| `QuotePanel` | The available routes, to choose from. Empty until there is a quote | |
| `QuoteCard` | One route with its costs and time | `quote` |
| `BridgeButton` | Sends. Its label says what is still missing | See below |
| `BridgeReview` | A last look before signing | `isOpen`, `onClose`, `onConfirm`, `confirming?`, `title?`, `confirmLabel?` |

`side` is `"from"` or `"to"`. `chains` and `tokens` limit the choice, as on the widgets.

#### `BridgeButton`

It shows the first [blocker](/docs/viakit/errors-and-blockers#blockers) as its label, opens the wallet drawer when a wallet is missing, and asks the user when the price changed.

| Prop | Type | What it does |
|---|---|---|
| `onTransfer?` | `(transfer) => void` | Called when the transfer has started |
| `onClick?` | `() => void` | Runs instead of sending, for example to open a `BridgeReview` |
| `children?` | `ReactNode` | The label when nothing is blocking |
| `gradient?`, `size?` | | The look, as on `Button` |

### Wallets

| Component | What it does | Props |
|---|---|---|
| `ConnectButton` | Opens the wallet drawer, and shows what is connected | `onClick?`, `gradient?` |
| `ConnectedWalletsRow` | The connected wallets as icons | `family?`, `spread?` |
| `WalletList` | A titled, collapsible list of wallets | `title`, `wallets`, `subtitle?`, `icon?`, `defaultOpen?`, `open?`, `onOpenChange?`, `children?` |
| `WalletRow` | One wallet: connect, install, or manage it | `wallet` |
| `WalletPicker` | A drop-down of connected wallets | `wallets`, `onSelect`, `selected?`, `placeholder?`, `trigger?`, `open?`, `onOpenChange?`, `children?` |

### Balances

| Component | What it does | Props |
|---|---|---|
| `AssetsSection` | The user's tokens and transfers, in two tabs | `tab?`, `onTabChange?` |
| `BalanceRow` | One token with its balance | `balance` |
| `Amount` | An exact amount as short text | `amount`, `symbol?`, `maxFraction?`, `smallFraction?` |

### Transfers

| Component | What it does | Props |
|---|---|---|
| `TransferHistory` | The saved transfers of the connected wallets, with filters | `onTransferClick?` |
| `TransferItem` | One transfer as a row | `record`, `onClick?` |
| `TransferPath` | The chains a transfer passes through | `route` |
| `TransferLinks` | Explorer links and transaction hashes | `record`, `copy?`, `links?` |

### Layout

| Component | What it does | Props |
|---|---|---|
| `NetworkModeToggle` | Switches between mainnet and testnet | `showConfirmation?`, `disabled?` |
| `ThemeSwitcher` | Lets the user pick the theme, corners or density | `setting?`, `label?`, `size?`, `showDescriptions?`, `searchable?`, `onChange?` |
| `Logo` | Your logo, matched to a light or dark theme | `src?`, `lightSrc?`, `darkSrc?`, `variant?`, `size?`, `alt?`, `fallbackText?`, `showFallback?`, `onClick?` |
| `MobileMenu` | A burger menu for small screens | `children` (a function that gets `close`), `title?` |
| `OfflineBanner` | Tells the user they are offline | `offlineMessage?`, `onlineMessage?`, `showBackOnline?` |
| `Icon` | The logo of a chain, token or wallet | `chain?`, `token?`, `wallet?`, `src?`, `size?`, `rounded?`, `onChain?`, `alt?` |

### `ChainTokenModal`

The picker window on its own. It takes `isOpen`, `onClose`, `side`, `options`, `selected?` and `onSelect(option, wallet?)`. `TokenButton` opens it for you.

---

## Primitives

Plain building blocks with viakit's look. They don't need `CoreProvider`, but they do need its stylesheet.

```tsx
import { Button, Card } from '@viakit/react/primitives'

export function Empty({ onStart }: { onStart: () => void }) {
  return (
    <Card title="No transfers yet">
      <Button label="Start one" onClick={onStart} />
    </Card>
  )
}
```

| Primitive | What it is | Main props |
|---|---|---|
| `Badge` | A small label | `variant`, `size`, `dot`, `icon`, `pill`, `outlined` |
| `Button` | A button, or a link with `href` | `label`, `variant`, `size`, `icon`, `loading`, `active`, `gradient`, `fullWidth`, `tooltip` |
| `Card` | A surface | `variant`, `padding`, `radius`, `bordered`, `raised`, `tone`, `title`, `icon` |
| `Collapsible` | A section that opens and closes | `label`, `header`, `defaultOpen`, `open`, `onOpenChange` |
| `CopyButton` | Copies text | `text`, `label`, `iconOnly`, `size` |
| `CopyText` | A long value, shortened, with a copy button | `value`, `href`, `keep` |
| `Dropdown` | A select menu | `items`, `value`, `onChange`, `placeholder`, `searchable` |
| `EmptyState` | What to show when there is nothing | `title`, `description`, `icon`, `action` |
| `Input` | A text field | `size`, `error`, `errorMessage`, `leftIcon`, `rightIcon` |
| `Modal` | A window over the page | `isOpen`, `onClose`, `title`, `footer`, `size`, `side` |
| `Popover` | A panel attached to a trigger | `open`, `onClose`, `trigger` |
| `Row` | A list row | `title`, `subtitle`, `start`, `end`, `onClick`, `selected` |
| `SearchInput` | A search field | `value`, `onChange`, `placeholder` |
| `Skeleton` | A loading placeholder | `circle` |
| `Stat` | A label with a value | `label`, `caption`, `variant`, `align` |
| `SvgIcon` | A line icon | `name`, `tone`, `gradient`, `active` |
| `Switch` | An on/off switch | `checked`, `onChange`, `loading` |
| `Tooltip` | A hint on hover | `content`, `position`, `disabled` |

Your editor lists every prop and its allowed values. The types ship with the package.

:::note Accessibility
A `Button` with only an icon needs an `aria-label` or a `tooltip`, so screen readers can name it.
:::

---

## Related

- [UI & Theming](/docs/viakit/ui-and-theming) — themes, colors and your own logos
- [Hooks](/docs/viakit/hooks) — the state behind these components
