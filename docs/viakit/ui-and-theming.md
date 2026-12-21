---
sidebar_position: 6
sidebar_label: UI & Theming
title: viakit UI & Theming
description: Use the viakit widgets, build your own bridge layout from components and hooks, and match your brand.
---

# viakit UI & Theming

`@viakit/react` works at **three levels**: complete widgets, the components they are built from, and the hooks under those. Start with a widget and go one level down where you need more control. You can mix all three on one page.

---

## The Provider

Everything goes inside `CoreProvider`. It carries your core, the theme, and the dialogs the kit shares: the wallet drawer, the transfer status window and the phone pairing code.

```tsx
import { BridgeWidget, ConnectButton, CoreProvider, Toaster, TransferTray } from '@viakit/react'
import '@viakit/react/styles.css'
import { core } from './core'

export default function App() {
  return (
    <CoreProvider core={core} theme="ocean">
      <ConnectButton />
      <BridgeWidget />
      <TransferTray />
      <Toaster />
    </CoreProvider>
  )
}
```

`TransferTray` (unfinished transfers) and `Toaster` (notifications) are optional, so you add them yourself.

---

## Level 1: Widgets

| Widget | What it looks like |
|---|---|
| `BridgeWidget` | Two cards, From and To, with a wallet on each side and the routes next to them |
| `SwapWidget` | One compact card, with a review step before signing |

Both take the same props:

```tsx
import { SwapWidget } from '@viakit/react'

export function BridgePage() {
  return (
    <SwapWidget
      from={43114}
      to={7776}
      token="USDC"
      tokens={['USDC']}
      url
      onTransfer={(transfer) => console.log(transfer.id, transfer.status)}
    />
  )
}
```

- `from`, `to`, `token` — what the form starts with
- `chains`, `tokens` — limit what can be picked
- `url` — keep the form in the page address, so users can share a link to it
- `onTransfer` — called when a transfer starts, and on each update after

---

## Level 2: Your Own Layout

The widgets are only an arrangement. Every part is exported and reads the same form state, so you can place them however you like:

```tsx
import {
  AmountInput,
  BridgeButton,
  FieldBalance,
  QuotePanel,
  ReceiveAmount,
  RecipientInput,
  SwapChains,
  TokenButton,
  useTransferView,
} from '@viakit/react'
import { Card } from '@viakit/react/primitives'

export function MyBridge() {
  const view = useTransferView()
  return (
    <Card title="Move your USDC">
      <TokenButton side="from" tokens={['USDC']} />
      <AmountInput />
      <FieldBalance side="from" />

      <SwapChains />

      <TokenButton side="to" tokens={['USDC']} />
      <ReceiveAmount />
      <RecipientInput />

      <QuotePanel />
      <BridgeButton onTransfer={(transfer) => view.open(transfer.id)} />
    </Card>
  )
}
```

There is nothing to wire up between the parts. `BridgeButton` knows what is missing, connects a wallet when one is needed and asks about a changed price.

:::note
In your own layout, opening the status window is up to you. That is what `view.open()` does here. The widgets do it for you.
:::

Every component is listed in [Components](/docs/viakit/components).

---

## Level 3: Hooks

For a UI that is entirely yours, read the state with hooks and call the actions:

```tsx
import { useEffect } from 'react'
import { Amount, useBridge } from '@viakit/react'

export function MiniForm() {
  const { selection, set, setDefaults, quote, blockers, submitting, submit } = useBridge()

  // USDC from Avalanche Fuji to PandaSea Testnet
  useEffect(() => setDefaults({ from: 43113, to: 7770, asset: 'USDC' }), [setDefaults])

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        submit().catch(() => {
          // Also reported to core.on('error')
        })
      }}
    >
      <input value={selection.amount ?? ''} onChange={(event) => set({ amount: event.target.value })} />
      {quote && (
        <p>
          You receive <Amount amount={quote.amountOut} symbol={quote.end.symbol} />
        </p>
      )}
      <button disabled={blockers.length > 0 || submitting}>Bridge</button>
    </form>
  )
}
```

:::caution Handle a changed price
If the price moved, `submit()` rejects with `PRICE_CHANGED` and `priceChanged` is set. Show both prices, then call `acceptPriceChange()` or `cancelPriceChange()`. `BridgeButton` already does this.
:::

Every hook is listed in [Hooks](/docs/viakit/hooks).

---

## Theming

### Pick a built-in theme

```tsx
<CoreProvider core={core} theme="midnight" corners="pill" density="compact">
```

| Setting | Choices |
|---|---|
| `theme` | `dark` (default), `light`, `high-contrast`, `purple`, `pink`, `rose`, `red`, `orange`, `gold`, `green`, `cyan`, `ocean`, `arctic`, `forest`, `sunset`, `midnight`, `mocha`, `neon`, `slate` |
| `corners` | `default`, `sharp`, `soft`, `pill` |
| `density` | `default`, `compact`, `comfortable` |

To let users choose, leave the prop out and add a `ThemeSwitcher`. Their choice is saved.

### Make your own theme

A theme is a set of CSS variables. Pick a name, pass it to `theme`, and set the variables you want to change:

```css
[data-theme='my-brand'] {
  --color-primary: #00e5e5;
  --color-primary-hover: #00c2c2;
  --color-accent: #7c5cff;
  --gradient-primary: linear-gradient(135deg, #00e5e5, #7c5cff);

  --color-bg: #0a0f14;
  --color-surface: #121a22;
  --color-surface-hover: #1b2630;
  --color-border: #24313d;

  --color-text: #ffffff;
  --color-text-muted: #93a4b3;

  --radius-lg: 0.75rem;
  --radius-3xl: 1.25rem;
}
```

```tsx
<CoreProvider core={core} theme="my-brand">
```

Anything you leave out keeps its value from the default dark theme.

| Variables | What they style |
|---|---|
| `--color-primary`, `-hover`, `-active`, `-muted` | Main buttons, selected items, links |
| `--color-secondary…`, `--color-accent…` | Secondary buttons, highlights |
| `--color-success…`, `--color-error…`, `--color-warning…`, `--color-info…` | Status colors |
| `--color-bg`, `--color-surface`, `--color-surface-hover`, `--color-surface-active`, `--color-surface-elevated` | Backgrounds |
| `--color-text`, `--color-text-muted`, `--color-text-dim`, `--color-text-disabled` | Text |
| `--color-border`, `--color-border-muted`, `--color-border-focus` | Borders |
| `--gradient-primary` | Buttons with `gradient` |
| `--radius-xs` to `--radius-3xl` | Corners |
| `--shadow-sm`, `--shadow-md`, `--shadow-lg` | Shadows |
| `--viakit-panel-bg`, `--viakit-panel-title`, `--viakit-drawer-width` | The wallet drawer |
| `--viakit-row-bg`, `--viakit-row-border` | Wallet rows |
| `--viakit-card-px`, `--viakit-card-py` | Card padding |

The theme applies inside `CoreProvider` only. It never restyles the rest of your page, and it doesn't set a page background. Give the provider a `className` if you want one, as in the [Quickstart](/docs/viakit/quickstart#step-4-add-the-provider-and-widget).

### Replace an icon

```tsx
<CoreProvider core={core} icons={{ spinner: '/brand/loader.svg', swap: <MySwapIcon /> }}>
```

---

## Using Tailwind

If your app uses Tailwind CSS 4, don't import `styles.css`. Let your own Tailwind build include the kit instead:

```css
@import '@viakit/react/tailwind.css';
@import 'tailwindcss/utilities.css' layer(utilities);
@source '../node_modules/@viakit/react/dist';
```

The `@source` path is relative to this CSS file.

:::caution Use one or the other
Loading both puts two copies of the same classes on the page, and they override each other.
:::

Almost every component takes a `className`, and your classes win over the kit's.

---

## Notifications

With a `Toaster` mounted, wallet events, deliveries and errors show up by themselves. Add your own with `useToast`:

```tsx
import { useToast } from '@viakit/react'
import { Button } from '@viakit/react/primitives'

export function SaveButton() {
  const toast = useToast()
  return <Button label="Save" onClick={() => toast({ tone: 'success', title: 'Saved.', text: 'Your settings are up to date.' })} />
}
```

---

## Next Steps

- [Recipes](/docs/viakit/recipes) — common jobs, ready to copy
- [Components](/docs/viakit/components) — every widget, component and primitive
- [Hooks](/docs/viakit/hooks) — every hook
- [Without React](/docs/viakit/without-react) — the same state, with no React at all
