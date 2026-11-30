# Automatic Finance Expense Tracker: Architecture & UI Implementation Spec

> **For the AI IDE / coding agent:** Read this whole file before writing code. Section 1-4 are architecture. Section 5-8 are the **exact UI spec** (the design reference image is described in words, because you cannot view images). Follow the tokens, sizes and structure literally. Do not invent a different look. Section 10 is the build order.

---

## 1. Product Summary

A web dashboard that **automatically tracks expenses**: it pulls in transactions (bank/account connections, CSV import, email/SMS/receipt parsing), auto-categorizes them (rules first, AI fallback), detects recurring payments, enforces spending limits, and presents everything in a clean "bento" dashboard.

**Stack**
| Concern | Choice |
|---|---|
| Build / framework | Vite + React 18 + TypeScript (strict) |
| Styling | Tailwind CSS v4 (design tokens in CSS `@theme`) |
| UI primitives | Radix UI (checkbox, dropdown-menu, select, popover, tooltip) wrapped in `shared/ui` |
| Icons | `lucide-react` |
| Routing | React Router v6 |
| Server state | TanStack Query |
| Client/UI state | Zustand (only for UI state: filters, selection, theme) |
| Tables | TanStack Table |
| Charts | Recharts (custom stacked bar with SVG pattern fill) |
| Forms / validation | react-hook-form + zod |
| Dates | date-fns |
| Money | integers in minor units + `Intl.NumberFormat` (never floats) |
| Mocking | MSW (Mock Service Worker), so the UI works before any backend exists |
| Tests | Vitest + React Testing Library + Playwright (smoke) |
| Lint/format | ESLint + Prettier + `eslint-plugin-boundaries` (enforces layer rules) |

---

## 2. Clean Architecture (Layers & Dependency Rule)

```
presentation (features/, shared/ui)  ──►  domain  ◄──  data (adapters)
                                          ▲
                               app/ (composition root wires everything)
```

**Rules (enforce with `eslint-plugin-boundaries`):**
1. `domain/` imports **nothing** from React, axios/fetch, or any other layer. Pure TypeScript.
2. `data/` implements interfaces defined in `domain/repositories`. It may import `domain/`.
3. `features/` (UI) may import `domain/` (types + use cases) and `shared/`. It must **never** import from `data/` directly. It gets repositories via the DI container in `app/di.ts`.
4. `shared/` imports nothing from `features/`, `data/`, or `domain/` (except pure value-objects like `Money` formatting if needed).
5. Components never format money/dates inline. They call `shared/lib/format.ts`.

### Folder structure

```
src/
├─ app/
│  ├─ main.tsx
│  ├─ App.tsx
│  ├─ providers.tsx            # QueryClientProvider, Router, Theme
│  ├─ router.tsx
│  └─ di.ts                    # composition root: picks Http* or Mock* repositories
│
├─ domain/
│  ├─ entities/
│  │  ├─ transaction.ts        # Transaction, TransactionStatus
│  │  ├─ wallet.ts             # Wallet (per-currency balance, limit, status)
│  │  ├─ card.ts               # PaymentCard (masked)
│  │  ├─ category.ts
│  │  ├─ spending-limit.ts
│  │  ├─ rule.ts               # auto-categorization rule
│  │  └─ summary.ts            # DashboardSummary, MonthlyPoint
│  ├─ value-objects/
│  │  ├─ money.ts              # { amountMinor: number; currency: CurrencyCode }
│  │  └─ currency.ts
│  ├─ repositories/            # INTERFACES ONLY (ports)
│  │  ├─ transaction-repository.ts
│  │  ├─ wallet-repository.ts
│  │  ├─ card-repository.ts
│  │  ├─ summary-repository.ts
│  │  ├─ limit-repository.ts
│  │  └─ automation-repository.ts
│  └─ usecases/
│     ├─ get-dashboard-summary.ts
│     ├─ list-transactions.ts
│     ├─ categorize-transaction.ts     # applies rules, then AI fallback
│     ├─ detect-recurring.ts
│     ├─ compute-limit-usage.ts
│     └─ convert-money.ts
│
├─ data/
│  ├─ http/client.ts           # fetch wrapper, auth header, error mapping
│  ├─ dto/                     # raw API shapes (zod schemas)
│  ├─ mappers/                 # dto → domain entity
│  ├─ repositories/
│  │  ├─ http-transaction-repository.ts
│  │  ├─ mock-transaction-repository.ts
│  │  └─ ... (same for each port)
│  └─ mocks/
│     ├─ seed.ts               # seed data (Section 9)
│     └─ handlers.ts           # MSW handlers
│
├─ features/
│  ├─ dashboard/
│  │  ├─ DashboardPage.tsx
│  │  ├─ components/
│  │  │  ├─ TotalBalanceCard.tsx
│  │  │  ├─ WalletsPanel.tsx
│  │  │  ├─ WalletMiniCard.tsx
│  │  │  ├─ StatTilesCard.tsx
│  │  │  ├─ StatTile.tsx
│  │  │  ├─ IncomeChartCard.tsx
│  │  │  ├─ SpendingLimitCard.tsx
│  │  │  ├─ MyCardsCard.tsx
│  │  │  ├─ PaymentCardVisual.tsx
│  │  │  └─ RecentActivitiesCard.tsx
│  │  └─ hooks/ (useDashboardSummary, useWallets, useCards, useLimit, useRecentTransactions)
│  ├─ transactions/            # full list page, filters, bulk actions, detail drawer
│  ├─ wallets/                 # add/edit wallet, set limit
│  ├─ cards/                   # add card flow
│  ├─ budgets/                 # per-category budgets
│  └─ automation/              # connections, rules editor, CSV/receipt import, recurring review
│
└─ shared/
   ├─ ui/                      # Button, Card, Badge, Input, Checkbox, Select, ProgressBar, IconButton, StatusDot, Avatar
   ├─ lib/ (format.ts, cn.ts, money.ts)
   ├─ hooks/
   └─ styles/ (index.css with @theme tokens, patterns.css)
```

---

## 3. Domain Model

```ts
// value-objects/money.ts
export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'INR';
export interface Money { amountMinor: number; currency: CurrencyCode } // 68937200 = $689,372.00

// entities
export type TransactionStatus = 'completed' | 'pending' | 'in_progress' | 'failed';
export interface Transaction {
  id: string;              // internal id
  reference: string;       // "INV_000076" (shown in table)
  title: string;           // "Mobile App Purchase"
  merchantIcon?: string;   // key into icon registry
  categoryId: string;
  amount: Money;
  direction: 'in' | 'out';
  status: TransactionStatus;
  occurredAt: string;      // ISO
  source: 'bank_sync' | 'csv' | 'email' | 'receipt_ocr' | 'manual';
  categorizedBy: 'rule' | 'ai' | 'user';
}
export interface Wallet { id: string; currency: CurrencyCode; balance: Money; monthlyLimit: Money; status: 'active' | 'inactive' }
export interface PaymentCard { id: string; brand: 'mastercard' | 'visa'; last4: string; expMonth: number; expYear: number; cvvMasked: string; status: 'active' | 'inactive'; theme: 'dark' | 'orange' }
export interface SpendingLimit { spent: Money; limit: Money }
export interface StatMetric { key: 'earnings' | 'spending' | 'income' | 'revenue'; value: Money; deltaPct: number } // deltaPct signed
export interface MonthlyPoint { month: string; profitMinor: number; lossMinor: number }
export interface DashboardSummary { totalBalance: Money; balanceDeltaPct: number; stats: StatMetric[]; monthly: MonthlyPoint[] }
```

**Security note:** never store or fetch full card numbers or CVV in the frontend. The UI shows masked data only (`**** **** 6782`). The "CVV 611" in the design is mock data; in production hide it or show it only after re-auth, via a tokenised provider.

---

## 4. The "Automatic" Part (Automation Pipeline)

Frontend only displays and configures this; the heavy lifting is backend. Define these ports now so the UI can be built against mocks:

1. **Ingest:** account aggregation (in India: an Account Aggregator such as Setu/Finvu; global: Plaid/TrueLayer), CSV upload, forwarded receipt emails, receipt OCR, SMS parsing.
2. **Normalize:** merchant cleanup, currency, dedupe.
3. **Categorize:** `categorize-transaction` use case: user rules → merchant dictionary → AI classifier; store `categorizedBy` so the UI can show an "Auto" badge and let the user correct (corrections create a new rule).
4. **Detect recurring:** subscriptions / EMIs flagged and surfaced in `features/automation`.
5. **Limits:** `compute-limit-usage` drives the Monthly Spending Limit bar and threshold alerts at 80% and 100%.
6. **Realtime:** SSE/WebSocket `transaction.created` event → invalidate TanStack Query keys `['transactions']`, `['summary']`, `['limit']`.

**API contract (REST, mocked by MSW first):**
```
GET  /api/summary?currency=USD
GET  /api/wallets            POST /api/wallets        PATCH /api/wallets/:id
GET  /api/cards              POST /api/cards
GET  /api/limit?month=2026-04
GET  /api/transactions?search=&status=&category=&cursor=&limit=
PATCH /api/transactions/:id  (category, status)
GET/POST/DELETE /api/rules
POST /api/imports/csv
```

---

## 5. Design Tokens (use exactly; define in `shared/styles/index.css`)

```css
@import "tailwindcss";

@theme {
  --font-sans: "Inter", ui-sans-serif, system-ui, sans-serif;

  /* surfaces */
  --color-page:        #EEEEEE;  /* page background (light grey) */
  --color-card:        #FFFFFF;  /* every main card */
  --color-inset:       #F6F6F6;  /* grey panels inside cards, stat tiles, table header */
  --color-border:      #E8E8E8;
  --color-border-soft: #EFEFEF;

  /* text */
  --color-ink:         #161616;  /* near-black: headings, big numbers, primary button */
  --color-ink-2:       #4A4A4A;  /* labels */
  --color-ink-3:       #8A8A8A;  /* captions, helper text, axis labels */

  /* brand orange */
  --color-brand-400:   #FF7A45;  /* gradient start (top-left) */
  --color-brand-500:   #F2561F;  /* solid orange: progress bar, chart hatch, orange card */
  --color-brand-600:   #E24A15;  /* gradient end (bottom-right) */

  /* semantic */
  --color-success:     #1F9D55;  --color-success-bg: #E6F6EC;
  --color-danger:      #E5484D;  --color-danger-bg:  #FDE9EA;
  --color-warning:     #F5B301;  /* "In Progress" dot */
  --color-info:        #3B6FE0;  /* legend swatch for Profit (see note in 6.5) */

  /* radii */
  --radius-card: 20px;
  --radius-tile: 16px;
  --radius-inner: 14px;
  --radius-pill: 999px;
}
```

**Gradients:**
- `.bg-brand-gradient` = `linear-gradient(145deg, #FF7A45 0%, #F2561F 55%, #E24A15 100%)`
- Black card gradient = `linear-gradient(145deg, #2A2A28 0%, #141414 100%)`
- Orange payment card = same brand gradient.

**Hatch patterns (`shared/styles/patterns.css`):**
```css
/* diagonal stripes used in the spending-limit track */
.hatch-track {
  background-image: repeating-linear-gradient(135deg,
    rgba(242,86,31,.28) 0 2px, rgba(242,86,31,.08) 2px 5px);
}
```
Chart bar hatch is an SVG `<pattern>` (see 6.5).

**Typography (Inter):**
| Use | Size / weight |
|---|---|
| Big balance `$689,372.00` | 26px / 500, letter-spacing -0.02em, `text-ink` |
| Stat tile value `$950` | 28px / 500 |
| Card title ("Total Income", "Recent Activities") | 18px / 500 |
| Small card title ("Monthly Spending Limit", "My Cards") | 13px / 500 |
| Label ("Total Balance", "Total Earnings") | 12px / 400, `text-ink-2` |
| Caption / helper / axis | 10-11px / 400, `text-ink-3` |
| Table cell | 12px / 400; header 11px / 500 `text-ink-2` |

**Shadows:** cards have no heavy shadow: `border: 1px solid var(--color-border-soft)` + `box-shadow: 0 1px 2px rgba(0,0,0,.03)`.

---

## 6. Page Layout & Component Specs (the design, in words)

### 6.1 Page grid

Page background `--color-page`. Content is a **3-column bento grid**, equal columns, gap 16px (12px under 1024px), page padding 24-32px, max-width ~1200px centered.

```
grid-template-columns: repeat(3, minmax(0, 1fr));
grid-template-areas:
  "balance   stats     income"
  "limit     activity  activity"
  "cards     activity  activity";
```
- **Row 1** height ≈ 230px (auto, but keep proportions: cards equal height).
- **Row 2-3** left column holds two stacked cards: *Monthly Spending Limit* (short, ≈ 84px tall) above *My Cards* (≈ 165px tall). *Recent Activities* spans columns 2-3 and spans both rows (height equals limit + cards + gap).
- Responsive: `<1024px` → 2 columns (balance+stats, income full, limit+cards, activity full); `<640px` → 1 column stack. The Recent Activities table scrolls horizontally on small screens.

All main cards: `bg-card rounded-[20px] border border-border-soft p-4` (16px padding; the big cards use 20px).

### 6.2 TotalBalanceCard (top-left)

Top row: left label **"Total Balance"** (12px, ink-2); right a **currency selector pill** (Radix Select): small rounded-full pill, 1px border, flag circle (16px) + "USD" + chevron-down, 28px tall.

Below: **`$689,372.00`** (26px/500).
Below: delta line: a small **green badge** (`bg-success-bg text-success`, rounded-md, 10px text, up-arrow icon) reading `↑ 5%`, followed by caption "than last month" (`text-ink-3`, 10px).

Then a row of **two full-width-half buttons**, height 44px, fully rounded, gap 8px:
- **Transfer**: `bg-ink text-white`, icon "arrow-left-right" (lucide `ArrowLeftRight`) left of label, 13px/500.
- **Request**: `bg-inset text-ink` (light grey), icon `ArrowLeftRight`-style swap icon, same size.

Then **WalletsPanel**: an inset rounded panel (`bg-inset rounded-[14px] p-3`).
- Header: **"Wallets"** (12px/500) then a thin vertical divider then "Total 6 wallets" (ink-3).
- Below, a row of **3 WalletMiniCards** (white, `rounded-xl`, p-2.5, equal width, gap 8px). Each contains:
  - top row: 16px round flag + currency code (11px/500) on the left; vertical three-dots (`MoreVertical`, 14px, ink-3) on the right.
  - amount (12px/500): `$22,678.00`, `€18,345.00`, `£15,000.00`.
  - caption (8-9px, ink-3): `Limit is $10k a month`, `Limit is €6k a month`, `Limit is £7.5k a month`.
  - status text (9-10px/500): **Active** in `text-success` (USD, EUR), **Inactive** in `text-danger` (GBP).

### 6.3 StatTilesCard (top-center)

A white card (p-3) containing a **2×2 grid** of tiles, gap 8px. Each tile `rounded-[16px]`, p-3.5, ~118px tall, flex-col:

- Top row: label (12px) left, **icon in a 24px circle** right (`bg-black/5` circle on grey tiles; `bg-white/25` on the orange tile; icon 12px).
- Big value (28px/500).
- Bottom row: delta badge + "This month" caption (10px).

| Tile | Style | Label | Value | Delta | Icon |
|---|---|---|---|---|---|
| 1 (top-left) | **Orange gradient** (`bg-brand-gradient`), all text white; badge is `bg-white/25 text-white` | Total Earnings | $950 | ↑ 7% | `Wallet` |
| 2 (top-right) | `bg-inset`, text ink | Total Spending | $700 | **↓ 5% in danger badge** (`bg-danger-bg text-danger`) | `Banknote`/bag icon |
| 3 (bottom-left) | `bg-inset` | Total Income | $1,050 | ↑ 8% (success badge) | `Coins`/database-stack icon |
| 4 (bottom-right) | `bg-inset` | Total Revenue | $850 | ↑ 4% (success badge) | `HandCoins`/money-bag icon |

The delta badge component takes a signed number: positive → green + up arrow; negative → red + down arrow.

### 6.4 SpendingLimitCard (bottom-left, top)

Title **"Monthly Spending Limit"** (13px/500). Below: a **progress bar**, height 10px, fully rounded, track uses `.hatch-track` (faint diagonal-striped orange); fill is solid `--color-brand-500` with rounded ends, width = `spent/limit` (here 1400/5500 ≈ **25-37%**; just compute it). Below the bar, a space-between row: left **`$1,400.00`** (11px/500) + " spent out of" (ink-3, 10px); right **`$5,500.00`** (11px/500).
Behavior: bar turns `--color-danger` at ≥100%, shows a subtle warning at ≥80%.

### 6.5 IncomeChartCard (top-right)

- Title **"Total Income"** (18px/500); subtitle **"View your income in a certain period of time"** (11px, ink-3).
- Inside: an inset rounded panel (`bg-inset rounded-[14px] p-3`) containing:
  - header row: **"Profit and Loss"** (11px/500) left; legend right: small square swatch + "Profit", black square + "Loss" (10px).
  - **Stacked bar chart**, x categories **Jan Feb Mar Apr May Jun Jul Aug**; y axis ticks **`00, 10k, 20k, 30k, 40k, 50k`** (10px ink-3, left side); **dashed horizontal grid lines** at each tick (very light, `#DADADA`, `strokeDasharray="3 3"`); no axis lines, no tick marks.
  - Each bar is a **stack**: **bottom segment = black** (`--color-ink`, "Loss"), **top segment = orange diagonal-hatched** ("Profit"). Bars are ~20px wide, with **fully rounded top and bottom corners on each segment** (radius ≈ 6px), a tiny 2px gap between the segments, `barCategoryGap` ≈ 30%.
  - Approximate values (thousands). Black = loss, orange = top of stack height (profit segment = top − black):

| Month | Black (loss) | Stack top |
|---|---|---|
| Jan | 22 | 36 |
| Feb | 18 | 42 |
| Mar | 14 | 35 |
| Apr | 20 | 39 |
| May | 19 | 43 |
| Jun | 28 | 48 |
| Jul | 21 | 40 |
| Aug | 14 | 33 |

  - **Hatch fill** via SVG `<defs>` inside the Recharts chart:
```tsx
<pattern id="profitHatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
  <rect width="6" height="6" fill="#F2561F" />
  <line x1="0" y1="0" x2="0" y2="6" stroke="#FFB59A" strokeWidth="2" />
</pattern>
// <Bar dataKey="profit" fill="url(#profitHatch)" shape={<RoundedBar />} />
```
  - **Design quirk:** in the reference image the *Profit* legend swatch is blue while the bars are orange-hatched. Make the legend swatch match the bar (orange hatch) for consistency; keep `--color-info` available if the owner wants the original blue.
  - Custom tooltip: small white rounded card showing month, profit, loss formatted as money.
  - Chart height ≈ 150px inside the panel, `ResponsiveContainer`.

### 6.6 MyCardsCard (bottom-left, lower)

- Header row: left = a **36px rounded-xl outlined icon button** (credit-card icon, 1px border) + **"My Cards"** (13px/500); right = **"+ Add new"** outlined pill button (`rounded-full`, 1px border, 11px/500, 28px tall, `Plus` icon).
- Below: a **horizontal scroll row** (`overflow-x-auto`, snap-x, hide scrollbar) of PaymentCardVisuals; the second card is **partially cut off at the right edge** (this is intentional, it hints at scrolling). Each card is ~150px wide × ~100px tall, `rounded-[14px]`, p-3, gap 8px, flex-col, justify-between.

**PaymentCardVisual (variant `dark`):** black gradient background. Top-left: **"Active"** pill (white bg, ink text, 8px, `rounded-full`, px-2). Top-right: **Mastercard logo** (two overlapping circles, red `#EB001B` and orange `#F79E1B`, 14px each). Left under the pill: a contactless/wifi-rotated icon (white, 10px). Center-right: a **blurred decorative chip** (translucent rounded rect with `backdrop-blur`). Bottom row: left "Card Number" caption (7px, white/60) over **`**** **** 6782`** (9px, white, mono-ish); right "EXP" over `09/29`, and "CVV" over `611` (same caption/value styling).

**PaymentCardVisual (variant `orange`):** `bg-brand-gradient`; same layout, white text, a **sparkle icon (`Sparkles`, white)** in place of the chip; number **`**** **** 4356`**; "Active" pill white.

### 6.7 RecentActivitiesCard (bottom, spans columns 2-3)

- Header row: left title **"Recent Activities"** (18px/500). Right: a **Search input** (`rounded-full`, 1px border, 36px tall, ~150px wide, `Search` icon left, placeholder "Search") and a **Filter button** (same pill style, label "Filter" + `SlidersHorizontal`/filter-lines icon right).
- Table inside a bordered container (`rounded-[14px] border border-border-soft`, overflow hidden). Columns: **[checkbox] · Order ID · Activity · Price · Status · Date · [⋯ actions]**.
- **Header row:** `bg-inset`, 40px tall, 11px/500 `text-ink-2`; header checkbox.
- **Body rows:** 44px tall, 12px text, a 1px bottom border `border-soft`, hover `bg-inset/60`. **Selected row** (checked) has `bg-inset` background and a checked black checkbox (`bg-ink`, white check, 4px radius, 14px box).
- **Activity cell:** a 16-20px brand-style icon (rounded) + title.
- **Price cell:** `$25,500` format (whole dollars, no decimals here).
- **Status cell:** a **6px colored dot + label**: Completed = `success` dot, Pending = `danger` dot (red), In Progress = `warning` dot (yellow). Label is ink, 12px.
- **Date cell:** `17 Apr, 2026 03:45 PM`. Format with date-fns: `dd MMM, yyyy hh:mm a`.
- **Actions cell:** `MoreHorizontal` icon button, ink-3.

Data (render exactly these in mocks):

| ☐ | Order ID | Activity | Price | Status | Date |
|---|---|---|---|---|---|
| ☐ | INV_000076 | Mobile App Purchase (app-store icon, blue) | $25,500 | Completed | 17 Apr, 2026 03:45 PM |
| ☐ | INV_000075 | Hotel Booking (airline/hotel icon, navy) | $32,750 | Pending | 15 Apr, 2026 11:30 AM |
| ☐ | INV_000074 | Flight Ticket Booking (flight icon, multi-colour) | $40,200 | Completed | 15 Apr, 2026 12:00 PM |
| ☑ (selected) | INV_000073 | Grocery Purchase (yellow spark icon) | $50,200 | In Progress | 14 Apr, 2026 09:15 PM |
| ☐ | INV_000073 | Software License (red Adobe-style icon) | $15,900 | Completed | 10 Apr, 2026 06:00 AM |

(The duplicate `INV_000073` is in the reference. In real data IDs are unique; use `INV_000072` for the last row.)

Do **not** use real brand logos or copyrighted marks in production. Use generic lucide icons in tinted rounded squares via an icon registry (`shared/ui/MerchantIcon`).

---

## 7. Shared UI Primitives (build these first, in `shared/ui`)

| Component | Notes |
|---|---|
| `Card` | `bg-card rounded-[20px] border border-border-soft`; props `padding`, `className` |
| `Button` | variants: `dark` (ink bg, white text), `soft` (inset bg), `outline` (border), sizes `md` (h-11), `sm` (h-7), always `rounded-full` |
| `DeltaBadge` | `value:number`, `tone?:'onBrand'`; arrow up/down, color from sign |
| `StatusDot` | `status` → color dot + label |
| `ProgressBar` | `value 0-1`, hatched track, rounded, danger at ≥1 |
| `Checkbox` | Radix; checked = black fill, white check |
| `IconCircle` | 24px circle for tile icons, `onBrand` variant |
| `PillInput` | search input with leading icon |
| `CurrencySelect` | flag + code pill (flags as inline SVG or emoji fallback) |
| `Avatar/MerchantIcon` | tinted rounded-square icon from registry |

`cn()` helper = `clsx` + `tailwind-merge`.

---

## 8. State, Data Flow & Conventions

- **Query keys:** `['summary', currency]`, `['wallets']`, `['cards']`, `['limit', month]`, `['transactions', filters]`.
- Each feature hook calls a **use case** from `domain/usecases` with a repository obtained from `app/di.ts`; components receive plain data.
- **Zustand stores (UI only):** `useDashboardUi` → `{ currency, selectedTransactionIds, search, statusFilter }`.
- **Loading states:** skeleton shapes that match each card (same radius and heights; no spinners).
- **Empty / error states** per card: friendly one-liner + retry.
- **Money:** all arithmetic in minor units; format only in `shared/lib/format.ts`: `formatMoney(m, {decimals: 'auto'|0|2})`.
- **Accessibility:** buttons have labels, table uses real `<table>` semantics with `scope="col"`, chart has a visually-hidden data table, color is never the only status indicator (dot + text).
- **Theming:** only tokens; no hex codes inside components. (Dark mode later by overriding tokens under `[data-theme=dark]`.)
- **Performance:** route-level code splitting (`React.lazy`), memoise chart data, virtualise the full transactions list.

---

## 9. Mock Seed Data (`data/mocks/seed.ts`)

```ts
summary: totalBalance 68937200 USD (minor), balanceDeltaPct 5,
stats: earnings 95000 (+7), spending 70000 (-5), income 105000 (+8), revenue 85000 (+4)   // minor units
wallets: USD 2267800 limit $10k active · EUR 1834500 limit €6k active · GBP 1500000 limit £7.5k INACTIVE
limit: spent 140000, limit 550000 USD
cards: mastercard ••6782 exp 09/29 cvv 611 dark active · ••4356 orange active
monthly (k): Jan 14/22, Feb 24/18, Mar 21/14, Apr 19/20, May 24/19, Jun 20/28, Jul 19/21, Aug 19/14   // profit/loss
transactions: the 5 rows in 6.7
```
(In the chart table, "Stack top" minus "Black" gives the profit segment: Jan 14, Feb 24, Mar 21, Apr 19, May 24, Jun 20, Jul 19, Aug 19.)

---

## 10. Build Order for the AI IDE

1. **Scaffold:** `npm create vite@latest finance-tracker -- --template react-ts`; install deps (tailwindcss v4 + `@tailwindcss/vite`, react-router-dom, @tanstack/react-query, @tanstack/react-table, zustand, recharts, lucide-react, clsx, tailwind-merge, date-fns, zod, react-hook-form, @radix-ui/react-{checkbox,select,dropdown-menu,tooltip}, msw, vitest, @testing-library/react, eslint-plugin-boundaries). Set up path aliases `@/domain`, `@/data`, `@/features`, `@/shared`, `@/app`. Load Inter font.
2. **Tokens:** write `shared/styles/index.css` and `patterns.css` exactly as in Section 5.
3. **Domain:** entities, `Money`, repository interfaces, use cases (pure TS, unit-test `compute-limit-usage`, `convert-money`).
4. **Data (mock first):** seed, mock repositories, MSW handlers, `app/di.ts` picking mocks via `import.meta.env.VITE_USE_MOCKS`.
5. **Shared UI primitives** (Section 7) with a simple `/styleguide` route to eyeball them.
6. **Dashboard components, one by one in this order:** `SpendingLimitCard` → `StatTilesCard` → `TotalBalanceCard` (+ Wallets) → `MyCardsCard` → `IncomeChartCard` → `RecentActivitiesCard`. Then compose `DashboardPage` using the grid in 6.1.
7. **Pixel pass:** compare against Section 6 dimensions (radii 20/16/14, heights, font sizes, dot colors, hatch patterns, partially-cut second card).
8. **Interactions:** currency switch, row selection, search/filter, "+ Add new" card modal, wallet three-dot menu (edit limit / deactivate), Transfer/Request dialogs (UI only).
9. **Feature pages:** `/transactions`, `/automation` (rules editor, recurring review, CSV import), `/wallets`, `/budgets`.
10. **Swap mocks for real API** by implementing `Http*Repository` classes only; no UI changes allowed.
11. **Tests:** unit (domain), component (DeltaBadge, ProgressBar, table selection), Playwright smoke: dashboard renders all six cards.

### Definition of done (visual acceptance checklist)
- [ ] Page bg is light grey; all main cards white with 20px radius.
- [ ] Exactly the 3-column bento layout in 6.1, with *Recent Activities* spanning two columns and two rows.
- [ ] First stat tile is orange-gradient with white text; the other three are light grey.
- [ ] "Transfer" is a black pill; "Request" is a light grey pill.
- [ ] Wallet minis show Active (green) / Inactive (red) with limits.
- [ ] Chart: 8 months, black bottom segments, orange-hatched top segments, dashed gridlines, `00-50k` axis.
- [ ] Spending-limit bar has a hatched track and solid orange fill.
- [ ] Second card in *My Cards* is clipped on the right edge.
- [ ] Table has a checked/highlighted row, colored status dots, formatted dates.
- [ ] No hardcoded colors/sizes outside the tokens; no cross-layer imports (lint passes).
