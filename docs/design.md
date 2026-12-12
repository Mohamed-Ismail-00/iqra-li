# Design — «اقرأ لي»

Milestone M1, task `P1-08`; rewritten for phase R (`R-01`, 2026-12-12, direction A «ورق الدمغة», D-19). Phases R and 9 build and review against this file. Words and tone: `docs/copy-guide.md`. Screens: `docs/wireframes/`.

## Contents

1. Direction
2. Color
3. Type
4. Layout and grid
5. The margin mark (signature element)
6. Components and states
7. Icons
8. Motion
9. Accessibility rules
10. Avoid list
11. CSS variables

---

## 1. Direction

**Subject:** an official Egyptian paper (a lease, a work contract, a court notice) and a calm person explaining it.
**Audience:** ordinary people, many over 50, often reading on a phone, often worried about the paper in their hand.
**Primary job:** show *the paper itself* with the dangerous parts marked, and next to it what each part means and what to do.

**Idea: "stamp paper" (ورق الدمغة).** The interface is a desk with official paper on it. Every page is a sheet resting on a pale security-paper desk: a guilloche letterhead strip on top, a double rule under the title, a soft stacked-paper edge underneath. The header is the ink-blue band of an official letterhead. A careful reader's pen marks the risky lines in the severity colors, writes a note in the margin, and a red stamp closes the reading. Nothing floats: every title, list and form sits on paper.

**Principles:**

1. **The paper is the hero.** The home page opens on a marked sample sheet; the document view opens on the page itself.
2. **One ink, three marks.** Ink blue (`--brand`) is the only brand color: buttons, links, the header band, the current page. Red, orange and teal mean risk and nothing else.
3. **Everything rests on paper.** Pages are sheets (`.page`), sections inside a sheet are split by rules, small things (summary, filters, chat messages) are slips on the sheet. No free-floating text on the desk except the home headline.
4. **Read before decoration.** Large type, long line-height for Arabic, short lines, generous space.
5. **Arabic first.** Layouts are drawn right-to-left first and mirrored with logical properties.
6. **One orchestrated moment per screen.** Home: the pen marks the sample and the stamp lands. Document: the boxes are drawn on the page. Dashboard: the numbers count up and the charts draw in. Everything else only answers an action.

---

## 2. Color

### 2.1 Base

| Token | Light | Dark | Use |
|---|---|---|---|
| `--desk` | `#E9EEE9` | `#0C111C` | Page background, with a faint guilloche field (`body::before`) |
| `--paper` | `#FDFDFB` | `#141B29` | Sheets, cards, inputs |
| `--surface` | `#F2F5F1` | `#1A2335` | Slips on a sheet: filters tray, chart frame, table header, skeletons |
| `--ink` | `#141A24` | `#E9EDF4` | Text |
| `--ink-2` | `#4B5462` | `#A6B0C3` | Secondary text, captions |
| `--rule` | `#D5DCD5` | `#283349` | Hairline dividers (decorative) |
| `--rule-strong` | `#808B81` | `#64749C` | Input and control borders (≥ 3:1) |
| `--brand` | `#1F3A7A` | `#9FB6FF` | Ink blue: primary button, links, focus ring, current page, stamps |
| `--brand-tint` | `#E6EBF6` | `#1C2A4C` | Chosen option, my chat messages, selection |
| `--header-bg` | `#1F3A7A` | `#101A30` | The letterhead band |

### 2.2 Severity (the only other colors)

| Severity | Word (ar / en) | Light text | Light tint | Dark text | Dark tint |
|---|---|---|---|---|---|
| `high` | خطير / Serious | `#B42318` | `#FBE9E7` | `#FF8F84` | `#3B1916` |
| `medium` | انتبه / Watch out | `#A64A06` | `#FCEFDF` | `#F6B462` | `#3A2612` |
| `info` | للعلم / For your info | `#0B6E69` | `#E1F2F0` | `#62D3C6` | `#0F2F2C` |
| uncertain | غير مؤكد / Not sure | `#5E5E5B` | `#ECEDEA` | `#A8ADB8` | `#232A38` |

`info` moved from blue to teal in phase R so it never looks like the ink-blue brand.

### 2.3 Measured contrast (WCAG 2.1)

Computed on 2026-12-12 with the WCAG relative-luminance formula. Text needs ≥ 4.5:1, controls and borders ≥ 3:1.

| Pair | Light | Dark |
|---|---|---|
| `--ink` on `--paper` / on `--desk` | 17.14 / 14.86 | 14.68 / 16.08 |
| `--ink-2` on `--paper` / `--surface` / `--desk` | 7.52 / 6.96 / 6.51 | 7.89 / 7.20 / 8.65 |
| `--rule-strong` on `--paper` / `--surface` | 3.48 / 3.22 | 3.71 / 3.38 |
| `--brand` on `--paper` / on `--brand-tint` | 10.60 / 9.04 | 8.71 / 7.14 |
| Button text on `--brand` | 10.80 | 9.54 |
| Header text / muted links on `--header-bg` | 10.80 / 7.20 | 14.75 / 7.93 |
| `high` on paper / on its tint | 6.46 / 5.61 | 7.81 / 7.12 |
| `medium` on paper / on its tint | 5.72 / 5.15 | 9.54 / 7.93 |
| `info` on paper / on its tint | 5.98 / 5.27 | 9.56 / 7.96 |
| uncertain on paper / on its tint | 6.39 / 5.54 | 7.66 / 6.39 |

**High contrast mode** (`[data-contrast="high"]`): `--ink-2` becomes `--ink`, `--rule` becomes `--rule-strong`, tints become `--paper`, the desk pattern disappears, and highlight boxes get a 3 px border.

### 2.4 Guilloche

Two small SVG tiles generated once from sine waves (`styles/guilloche.css`, about 8 kB): `--guilloche-band` (crossing waves, the letterhead strip, the header, the footer rule, the sample paper) and `--guilloche-field` (the faint desk pattern). They are used as CSS masks, so their color follows the theme.

---

## 3. Type

### 3.1 Families

| Role | Family | Why | Files |
|---|---|---|---|
| Display (page titles, the hero line, big numbers) | **Reem Kufi** (OFL, Arabic + Latin, variable 400–700) | A geometric Kufi with clear character: it reads as Egyptian signage and official stamps rather than a tech product, and its Latin is drawn to match | `reem-kufi-arabic.woff2`, `reem-kufi-latin.woff2`, weights 500 and 700 |
| Text (everything else, including the original clause text) | **IBM Plex Sans Arabic** (OFL, Arabic + Latin) | Calm, open Arabic forms that stay legible at small sizes and on cheap phone screens; true Latin companion; many weights | `plex-arabic-400/500/600.woff2` (Arabic and Latin subsets) |

- Both self-hosted in `client/public/fonts/` with `font-display: swap` and `unicode-range` subsets, so English pages do not download Arabic glyphs and the reverse.
- Fallbacks: `"Reem Kufi", "Segoe UI", Tahoma, sans-serif` and `"IBM Plex Sans Arabic", "Segoe UI", Tahoma, sans-serif`.
- Two families only. The original clause text is told apart by setting (indent, margin mark, `--ink-2`), not by a third face.

### 3.2 Scale

Base 18 px for body text (Arabic needs more size than Latin at the same reading distance). Ratio 1.25 (major third). All sizes in `rem` on a 16 px root, so the three font-size settings (100%, 112.5%, 125% on `<html>`) scale everything.

| Token | rem | px | Family / weight | Line-height (ar / en) | Use |
|---|---|---|---|---|---|
| `--fs-xs` | 0.8125 | 13 | Plex 500 | 1.6 / 1.5 | Badge word, table meta |
| `--fs-sm` | 0.9375 | 15 | Plex 400 | 1.7 / 1.55 | Captions, helper text, error text |
| `--fs-md` | 1.125 | 18 | Plex 400 | 1.85 / 1.6 | Body, clause text, inputs, buttons |
| `--fs-lg` | 1.375 | 22 | Plex 600 | 1.6 / 1.45 | Card titles, section headings |
| `--fs-xl` | 1.75 | 28 | Reem Kufi 500 | 1.4 / 1.3 | Page titles |
| `--fs-2xl` | 2.25 | 36 | Reem Kufi 700 | 1.3 / 1.2 | Dashboard numbers, document title on desktop |
| `--fs-3xl` | 3 | 48 | Reem Kufi 700 | 1.25 / 1.15 | Home hero line (desktop only; 36 px on mobile) |

- **Line length:** body text max `34em` in Arabic and `66ch` in English.
- **Alignment:** start-aligned everywhere (right in Arabic, left in English). Never justified (Arabic justification without kashida tuning leaves rivers). Never centered except a single empty-state line.
- **Numbers:** Western digits in both languages (`Intl.NumberFormat` with `numberingSystem: "latn"`), so amounts, dates and tables read the same in both languages and match what users type. The original clause text keeps its digits as printed. Dates follow the current language.
- **No all-caps labels, no letter-spaced eyebrows** above headings.

---

## 4. Layout and grid

| Width | Main padding | Sheet padding |
|---|---|---|
| < 768 px (design at 375) | 12 px | 32 / 16 px |
| 768–1023 px | 32 px | 48 / 32 px |
| ≥ 1024 px | 32 px, content max 76 rem | 48 px |

- **Spacing scale** (`--sp-*`): 4, 8, 12, 16, 24, 32, 48, 64, 96 px.
- **The sheet** (`.page`, `.auth-page`, home sections): `--paper`, 1 px `--rule`, `--radius-sheet` 10 px, `--sheet-shadow` (two thin paper edges and a soft shadow), the guilloche strip on top, the title over a 3 px double rule.
- **Inside a sheet:** sections split by a 1 px rule; slips (`--surface` + rule + 6 px radius) for the summary, filters, chart frames, chat and answers.
- **Radius:** 6 px controls and slips, 10 px sheets, 2 px highlight boxes, round only for the step number and the stamp.
- **Header:** the ink-blue band, sticky, one row on phones (name, language, theme, «القائمة»); links in one row from 1024 px with a white bar under the current page.
- **Narrow forms** (login, register, settings) sit in a centered sheet.
- **Asymmetry:** the home hero splits 7 / 5: the sample sheet on the start side, the headline on the end side and lower. On mobile the headline comes first.

### 4.1 Document view (the core screen)

```
Desktop, Arabic (RTL)                                   Mobile, Arabic
┌─────────────────────────────────────────────────┐    ┌───────────────────┐
│ ‹ مستنداتي     عقد إيجار الشقة       ⋯ مشاركة   │    │ ‹  عقد إيجار الشقة │
├──────────────────────────────┬──────────────────┤    ├───────────────────┤
│  ┌────────────────────────┐  │ الخلاصة           │    │ الخلاصة (3 سطور)   │
│  │ page image             │  │ ───────────────  │    │ ┃ خطير  ٣  ┃ انتبه ٢│
│  │   ████ (red box)       │  │ ┃ خطير  البند 4   │    ├───────────────────┤
│  │   ▒▒▒▒ (orange box)    │  │ ┃ شرط جزائي...    │    │ page image        │
│  │                        │  │ ┃ يعني إيه ...    │    │  ████  ▒▒▒▒       │
│  └────────────────────────┘  │ ───────────────  │    ├───────────────────┤
│   صفحة 1 من 3   ‹  ›         │ ┃ انتبه  البند 7  │    │ ┃ خطير  البند 4    │
│                              │ ...              │    │ card ...          │
│  (7 columns)                 │  (5 columns)     │    │ ┃ انتبه البند 7    │
└──────────────────────────────┴──────────────────┘    └───────────────────┘
```

- Desktop: page image on the start side, sticky while the cards scroll on the end side.
- The two columns start at 1024 px (approved 2026-12-12, `P6-02`): at 768 px the cards column would be under 300 px, so tablets keep the mobile order.
- Mobile: summary and severity counts first, then the page, then the cards. Tapping a box scrolls to its card and opens it; the card has «ورّيني في الورقة» to go back.
- English mirrors the whole layout (page on the left).

---

## 5. The margin mark (signature element)

The one memorable thing. A **4 px vertical bar on the inline-start edge** in the severity color, followed by the severity icon and word. It is the same mark everywhere a risk appears, so people learn it once:

| Place | How the mark appears |
|---|---|
| Highlight box on the page image | Tint fill + 2 px border in the severity color, and a small tab on the box's start edge with the icon |
| Clause card | Bar along the card's start edge; badge (icon + word) on the first line |
| «مستنداتي» list row | Bar on the row's start edge for the document's highest severity, with the word |
| Document summary | One mark per severity with its count: «┃ خطير 3» |
| Deadline row | `legal_deadline` deadlines carry the red mark |
| Admin risk chart | Bars use the same three colors, with the words in the legend |

No other element may use a severity color. Ink-blue bars (the summary slip, deadline rows, my chat messages) mean "yours" or "the reader's note", never risk.

---

## 6. Components and states

Each component has the states: default, hover, focus-visible, active, disabled, error (where it applies), loading (where it applies), in both themes.

| Component | Default | Hover | Focus-visible | Disabled | Error / loading |
|---|---|---|---|---|---|
| Primary button | `--brand` background, `--brand-ink` text, 6 px radius, 48 px tall, `--fs-md` 600, a 2 px darker edge below | Background `--brand-hover`; pressed moves down 1 px | 2 px `--brand` outline, 3 px offset | 40% opacity, `cursor: not-allowed` | Loading: label stays, a 16 px spinner at the end, `aria-busy="true"` |
| Secondary button | `--paper`, 1 px `--brand-line` border, `--brand` text | Background `--brand-tint` | Same ring | Same | — |
| Text button / link | `--brand` text, underline 1 px with 4 px offset | Underline 2 px | Same ring | — | — |
| Input | `--surface` background, 1 px `--rule-strong` border, 48 px tall, label above | Border `--ink-2` | Border 2 px `--ink` + ring | `--surface` with `--ink-2` text | Border 2 px `high` color, message below with the `high` icon, linked by `aria-describedby` |
| Severity badge | Icon + word, `--fs-xs` 500, tint background, severity text color | — | — | — | — |
| Clause card | Margin mark, badge, clause key («البند 4»), original text in `--ink-2` indented, then «يعني إيه» / «ليه خطير» / «تعمل إيه» as three short labeled blocks | Background `--surface` | Ring around the card | — | Uncertain: grey mark and «غير مؤكد», plus one line explaining why |
| Highlight box | Tint 55% + 2 px border | Border 3 px | 3 px `--ink` outline outside the box | — | Selected: border 3 px and the card opens |
| Progress | Thin 4 px `--ink` bar on `--rule`, a sentence above it («بقرا صفحة 2 من 3») in an `aria-live="polite"` region | — | — | — | Failed: the sentence becomes the error with «حاول تاني» |
| Table (admin) | Header on `--surface`, rows split by `--rule`, numbers end-aligned | Row background `--surface` | Ring on the focused row control | — | Loading: 5 skeleton rows in `--surface` |
| Empty state | One sentence and one action, start-aligned | — | — | — | — |
| Error state | What happened, how to fix it, a «حاول تاني» button | — | — | — | — |
| Toast | `--ink` background, `--paper` text, bottom of screen, 5 s, `role="status"` | — | Close button focusable | — | — |

**Loading:** skeleton blocks in `--surface` with the real layout's shape; no spinners for whole pages. **Charts (Recharts):** `--brand` for single series, drawn in once (700 ms) unless reduced motion, the three severity colors only for the risk chart, `--rule` grid lines, labels in Plex `--fs-sm`.

---

## 7. Icons

Hand-drawn simple SVG set in `client/src/components/ui/Icon.jsx` (no icon library), 1.75 px stroke, 20 px default, `currentColor`, `aria-hidden="true"` (the word next to it carries the meaning).

| Severity | Shape | Why |
|---|---|---|
| `high` | Triangle with «!» | Different outline from the others, so it is recognizable in grayscale |
| `medium` | Circle with «!» | |
| `info` | Circle with «i» | |
| uncertain | Circle with «?» | |

Other icons (upload, camera, calendar, share, speaker, send, bell, menu, close, chevrons) follow the same stroke. Chevrons and arrows flip in RTL (`transform: scaleX(-1)` under `[dir="rtl"]`); the severity, camera and speaker icons do not.

---

## 8. Motion

CSS only (`styles/motion.css`), transform and opacity only, so nothing shifts the layout. Tokens: `--ease-out`, `--ease-stamp` (a small overshoot), `--dur-fast` 140 ms, `--dur` 240 ms, `--dur-slow` 520 ms.

| Motion | Where | Duration |
|---|---|---|
| Page settles onto the desk (fade + 10 px rise) | Every route change (`Layout.jsx` keys the wrapper by path) | 520 ms |
| Pen mark: tint drawn across the line from the start side, then the margin note | Home sample (in turn, 450 ms apart), page boxes in the document view | 520 ms |
| Stamp lands (scale 1.5 to 1 with a small bounce, slight turn) | Home sample after the last mark; empty-state seal | 520 ms |
| Reveal on scroll (`useInView`) | Home steps, 120 ms apart | 520 ms |
| Scanner light down a small paper | Analysis progress | 2.2 s loop |
| Shimmer over skeleton rows | Loading | 1.4 s loop |
| Count up (`useCountUp`, requestAnimationFrame) | Dashboard numbers | 900 ms |
| Bars and line draw in (Recharts) | Dashboard charts | 700 ms |
| Card lift and body pop-in | Clause card open | 240 ms |
| Progress bar width | Analysis | 300 ms |

Under `prefers-reduced-motion: reduce` every duration and delay is 0 and loops run once, so each animation shows its last frame; `useCountUp` and the charts show the final value at once.

---

## 9. Accessibility rules

- WCAG 2.1 AA in both themes and both languages (contrast in 2.3).
- Severity never by color alone: icon + word everywhere (section 5).
- `<html lang dir data-theme>` set before first paint.
- One `h1` per page; landmarks `header`, `nav`, `main`, `footer`.
- Focus ring always visible on keyboard focus (`:focus-visible`), 2 px `--brand` (white inside the header band), never removed.
- Highlight boxes are buttons with `aria-label` = severity word + clause key + first words of the clause; arrow keys move between boxes on a page.
- Touch targets ≥ 44 × 44 px; text resizes to 125% with no horizontal scroll at 375 px.
- Live regions: analysis progress (`polite`), toasts (`status`), form errors on submit (`assertive` summary at the top).

---

## 10. Avoid list

Checked in `R-08` on every page. Any of these is a bug:

| Avoid | Instead |
|---|---|
| Gradients, glow, glassmorphism, blurred blobs | Flat paper on a desk; the only gradient is the skeleton shimmer |
| Purple or a second brand color | Ink blue only; the severity colors only for risk |
| Text floating on the background | Every block on a sheet or a slip |
| Emoji as icons | The SVG set in section 7 and the drawn step pictures |
| Three equal cards under a centered heading | One sheet with three steps split by rules |
| Lorem ipsum or invented features | Real copy from `copy-guide.md`, a real page from the seed |
| Pill buttons, radius above 10 px | 6 px controls, 10 px sheets |
| Big soft shadows on everything | The stacked-paper edge on sheets, a lift only on an open card |
| All-caps or letter-spaced labels above headings | Plain headings |
| Accenting one word of a headline | The whole headline in one style |
| Entrance animations on every element | The motions in section 8 only |
| Stock illustrations of people or robots | The sample paper, line drawings of paper |

---

## 11. CSS variables

The tokens live in `client/src/styles/variables.css` (light in `:root`, dark in `[data-theme="dark"]`, then the high-contrast and font-size overrides), the guilloche tiles in `styles/guilloche.css`, and the keyframes in `styles/motion.css`. Sections 2, 4 and 8 list their values; the CSS file is the source of truth.
