# Design — «اقرأ لي»

Milestone M1, task `P1-08`. Phases 5, 6 and 8 build and review against this file. Words and tone: `docs/copy-guide.md`. Screens: `docs/wireframes/`.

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

**Idea: "a careful reader's pen in the margin."** A good lawyer reading your contract does not redesign it. They put a mark in the margin beside the line that matters and write a short note. Our interface does the same: the page stays white and quiet, black text on white, and the only color in the whole product is the reviewer's mark: red, orange or blue, always with a symbol and a word. Everything else is type, white space and thin rules.

**Principles:**

1. **The paper is the hero.** The home page and the document view open on a real page image, not an illustration.
2. **Color means risk, and nothing else.** No brand color, no colored buttons, no colored links. If something is colored, it is a severity.
3. **Read before decoration.** Large type, long line-height for Arabic, short lines, generous space. A worried person should never hunt for the answer.
4. **Arabic first.** Layouts are drawn right-to-left first and mirrored for English with logical properties; nothing is designed in English and then flipped.
5. **One bold thing per screen.** On the document view it is the marked page; on the home page it is the sample page; on the dashboard it is the AI-accuracy chart. The rest stays quiet.

---

## 2. Color

### 2.1 Base

| Token | Light | Dark | Use |
|---|---|---|---|
| `--paper` | `#FFFFFF` | `#0E0E0E` | Page background |
| `--surface` | `#F6F6F4` | `#1A1A19` | Quiet areas: page-image frame, sidebar, table header, input background |
| `--ink` | `#0E0E0E` | `#F2F2F0` | Text, primary button background, focus ring |
| `--ink-2` | `#4A4A48` | `#B4B4B0` | Secondary text, captions, placeholders |
| `--rule` | `#D9D9D6` | `#2E2E2C` | Hairline dividers (decorative, 1 px) |
| `--rule-strong` | `#8A8A86` | `#6E6E6A` | Input and control borders (≥ 3:1 against the background) |

### 2.2 Severity (the only colors)

| Severity | Word (ar / en) | Light text | Light tint | Dark text | Dark tint |
|---|---|---|---|---|---|
| `high` | خطير / Serious | `#B42318` | `#FDECEA` | `#FF8A80` | `#3A1714` |
| `medium` | انتبه / Watch out | `#B54708` | `#FEF0E1` | `#FDB264` | `#3A2410` |
| `info` | للعلم / For your info | `#1D4ED8` | `#E8EFFD` | `#8AB4FF` | `#14223F` |
| uncertain | غير مؤكد / Not sure | `#5E5E5B` | `#EFEFEC` | `#A8A8A4` | `#262625` |

The tint fills highlight boxes on the page image (at 55% opacity over the image) and the badge background; the text color is the mark, the border and the badge text.

### 2.3 Measured contrast (WCAG 2.1)

Computed on 2026-12-05 with the WCAG relative-luminance formula. Text needs ≥ 4.5:1, controls and borders ≥ 3:1.

| Pair | Light | Dark |
|---|---|---|
| `--ink` on `--paper` | 19.30 | 17.22 |
| `--ink-2` on `--paper` | 8.88 | 9.28 |
| `--ink-2` on `--surface` | 8.21 | 8.37 |
| `--rule-strong` on `--paper` (control border) | 3.47 | 3.77 |
| `high` text on paper / on its tint | 6.57 / 5.75 | 8.46 / 7.01 |
| `medium` text on paper / on its tint | 5.43 / 4.85 | 10.78 / 8.15 |
| `info` text on paper / on its tint | 6.70 / 5.81 | 9.24 / 7.56 |
| uncertain text on paper / on its tint | 6.51 / 5.65 | 8.09 / 6.35 |
| Button text on `--ink` | 19.30 | 17.22 |

**High contrast mode** (`[data-contrast="high"]`): `--ink-2` becomes `--ink`, `--rule` becomes `--rule-strong`, tints become `--paper`, and highlight boxes get a 3 px solid border in the severity color.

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

| Width | Columns | Margin | Gutter | Max content |
|---|---|---|---|---|
| < 768 px (mobile, design at 375) | 4 | 16 px | 16 px | 100% |
| 768–1439 px (tablet) | 8 | 32 px | 24 px | 100% |
| ≥ 1440 px (desktop) | 12 | auto | 32 px | 1200 px |

- **Spacing scale** (`--sp-*`): 4, 8, 12, 16, 24, 32, 48, 64, 96 px. Sections are separated by 64 px (mobile 48), not by boxes.
- **Separation:** a 1 px `--rule` line or white space. No card shadows. Surfaces (`--surface`) only for the page-image frame, the app sidebar and form inputs.
- **Radius:** 4 px on inputs, buttons and badges; 2 px on highlight boxes; 0 on page images and tables. Nothing above 6 px.
- **App shell:** on desktop a narrow start-side sidebar (240 px, `--surface`) with the main navigation; on mobile a top bar with the page title and a bottom bar with 4 destinations (مستنداتي، ارفع، مواعيدي، المزيد). Touch targets ≥ 44 × 44 px.
- **Asymmetry:** the home hero splits 7 / 5 columns: the marked sample page on the start side (right in Arabic), the headline and the action on the end side, starting lower than the page top. On mobile the headline comes first, then the page.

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

No other element may use a colored bar, colored border or tint.

---

## 6. Components and states

Each component has the states: default, hover, focus-visible, active, disabled, error (where it applies), loading (where it applies), in both themes.

| Component | Default | Hover | Focus-visible | Disabled | Error / loading |
|---|---|---|---|---|---|
| Primary button | `--ink` background, `--paper` text, 4 px radius, 48 px tall, `--fs-md` 500 | Background `--ink-2` | 2 px `--ink` outline, 3 px offset | 40% opacity, `cursor: not-allowed` | Loading: label stays, a 16 px spinner at the end, `aria-busy="true"` |
| Secondary button | Transparent, 1 px `--rule-strong` border, `--ink` text | Background `--surface` | Same ring | Same | — |
| Text button / link | `--ink` text, underline 1 px with 3 px offset | Underline 2 px | Same ring | — | — |
| Input | `--surface` background, 1 px `--rule-strong` border, 48 px tall, label above | Border `--ink-2` | Border 2 px `--ink` + ring | `--surface` with `--ink-2` text | Border 2 px `high` color, message below with the `high` icon, linked by `aria-describedby` |
| Severity badge | Icon + word, `--fs-xs` 500, tint background, severity text color | — | — | — | — |
| Clause card | Margin mark, badge, clause key («البند 4»), original text in `--ink-2` indented, then «يعني إيه» / «ليه خطير» / «تعمل إيه» as three short labeled blocks | Background `--surface` | Ring around the card | — | Uncertain: grey mark and «غير مؤكد», plus one line explaining why |
| Highlight box | Tint 55% + 2 px border | Border 3 px | 3 px `--ink` outline outside the box | — | Selected: border 3 px and the card opens |
| Progress | Thin 4 px `--ink` bar on `--rule`, a sentence above it («بقرا صفحة 2 من 3») in an `aria-live="polite"` region | — | — | — | Failed: the sentence becomes the error with «حاول تاني» |
| Table (admin) | Header on `--surface`, rows split by `--rule`, numbers end-aligned | Row background `--surface` | Ring on the focused row control | — | Loading: 5 skeleton rows in `--surface` |
| Empty state | One sentence and one action, start-aligned | — | — | — | — |
| Error state | What happened, how to fix it, a «حاول تاني» button | — | — | — | — |
| Toast | `--ink` background, `--paper` text, bottom of screen, 5 s, `role="status"` | — | Close button focusable | — | — |

**Loading:** skeleton blocks in `--surface` with the real layout's shape; no spinners for whole pages. **Charts (Recharts):** `--ink` for single series, the three severity colors only for the risk chart, `--rule` grid lines, labels in Plex `--fs-sm`.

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

Only motion that answers an action or shows progress.

| Motion | Duration | Easing |
|---|---|---|
| Progress bar width | 300 ms | `ease-out` |
| Clause card open / close (height + opacity) | 180 ms | `ease-out` |
| Tapping a highlight box: scroll to its card, card border pulses once | 400 ms | `ease-in-out` |
| Theme switch | none (instant) | — |

No entrance animations on page load, no hover lifts, no parallax. Under `prefers-reduced-motion: reduce` every duration is 0 and scrolling is instant.

---

## 9. Accessibility rules

- WCAG 2.1 AA in both themes and both languages (contrast in 2.3).
- Severity never by color alone: icon + word everywhere (section 5).
- `<html lang dir data-theme>` set before first paint.
- One `h1` per page; landmarks `header`, `nav`, `main`, `footer`.
- Focus ring always visible on keyboard focus (`:focus-visible`), 2 px `--ink`, never removed.
- Highlight boxes are buttons with `aria-label` = severity word + clause key + first words of the clause; arrow keys move between boxes on a page.
- Touch targets ≥ 44 × 44 px; text resizes to 125% with no horizontal scroll at 375 px.
- Live regions: analysis progress (`polite`), toasts (`status`), form errors on submit (`assertive` summary at the top).

---

## 10. Avoid list

Checked in `P8-08` on every page. Any of these is a bug:

| Avoid | Instead |
|---|---|
| Gradients, glow, glassmorphism, blurred blobs | Flat white or near-black |
| Purple, teal, or any brand color | Black and white; the three severity colors only for risk |
| Colored buttons or links | `--ink` buttons, underlined links |
| Emoji as icons | The SVG set in section 7 |
| Three equal cards under a centered heading | Asymmetric layouts, lists with rules |
| Lorem ipsum or invented features | Real copy from `copy-guide.md`, a real page from the seed |
| Large rounded corners, pill buttons everywhere | 4 px radius maximum on controls |
| Drop shadows on cards | Rules and white space |
| All-caps or letter-spaced labels above headings | Plain headings |
| Accenting one word of a headline in color or italic | The whole headline in one style |
| Centered paragraphs | Start-aligned text |
| Hover lifts and entrance animations | Motion only from section 8 |
| Stock illustrations of people or robots | The real document page |

---

## 11. CSS variables

`client/src/styles/variables.css` (`P5-02`) starts from this:

```css
:root {
  --paper: #ffffff;
  --surface: #f6f6f4;
  --ink: #0e0e0e;
  --ink-2: #4a4a48;
  --rule: #d9d9d6;
  --rule-strong: #8a8a86;

  --high: #b42318;   --high-tint: #fdecea;
  --medium: #b54708; --medium-tint: #fef0e1;
  --info: #1d4ed8;   --info-tint: #e8effd;
  --unsure: #5e5e5b; --unsure-tint: #efefec;

  --font-display: "Reem Kufi", "Segoe UI", Tahoma, sans-serif;
  --font-text: "IBM Plex Sans Arabic", "Segoe UI", Tahoma, sans-serif;

  --fs-xs: 0.8125rem; --fs-sm: 0.9375rem; --fs-md: 1.125rem; --fs-lg: 1.375rem;
  --fs-xl: 1.75rem;   --fs-2xl: 2.25rem;  --fs-3xl: 3rem;
  --lh-text: 1.85;    --lh-heading: 1.35;

  --sp-1: 0.25rem; --sp-2: 0.5rem; --sp-3: 0.75rem; --sp-4: 1rem; --sp-6: 1.5rem;
  --sp-8: 2rem;    --sp-12: 3rem;  --sp-16: 4rem;   --sp-24: 6rem;

  --radius: 4px;
  --mark: 4px;
  --measure: 34em;
}

:root[lang="en"] { --lh-text: 1.6; --lh-heading: 1.25; --measure: 66ch; }

[data-theme="dark"] {
  --paper: #0e0e0e;
  --surface: #1a1a19;
  --ink: #f2f2f0;
  --ink-2: #b4b4b0;
  --rule: #2e2e2c;
  --rule-strong: #6e6e6a;

  --high: #ff8a80;   --high-tint: #3a1714;
  --medium: #fdb264; --medium-tint: #3a2410;
  --info: #8ab4ff;   --info-tint: #14223f;
  --unsure: #a8a8a4; --unsure-tint: #262625;
}
```

The default theme follows `prefers-color-scheme` until the user picks one in settings.
