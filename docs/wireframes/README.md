# Wireframes — «اقرأ لي»

Milestone M1, task `P1-05`. Low-fidelity layouts for the 8 main screens. Colors, fonts and final copy come from `docs/design.md` and `docs/copy-guide.md`; these files fix layout, content order and states only. All names, amounts and dates are fake.

## Files

- `wireframes.html`: one page with all screens. Open it directly; `?s=<screen>&lang=ar|en` shows one screen. Without `s` it shows all of them.
- `png/`: rendered screenshots, `<screen>-<mobile|desktop>-<ar|en>.png`. Mobile is 390 px wide, desktop 1280 px.

## Screens (8)

| # | Screen (`s`) | Role | Mobile + desktop AR | English LTR | Proposed client path (`P5-07`) |
|---|---|---|---|---|---|
| 1 | `home` | guest | yes | yes | `/` |
| 2 | `login` | guest | yes | — | `/login` |
| 3 | `upload` (with progress) | user | yes | — | `/upload` |
| 4 | `document` (highlights + cards) | user | yes | yes | `/documents/:id` |
| 5 | `deadlines` | user | yes | — | `/deadlines` |
| 6 | `queue` | reviewer | yes | — | `/review` |
| 7 | `review` (editor + chat) | reviewer | yes | — | `/review/:id` |
| 8 | `admin` | admin | yes | — | `/admin` |

20 PNGs in total: 8 screens × 2 sizes in Arabic, plus `home` and `document` × 2 sizes in English.

## Layout decisions

- **Document view, desktop:** the page with highlight boxes on one side and the clause cards on the other; selecting either one selects the other. **Mobile:** two tabs, «البنود» first, then «الورقة»; «ورّيني في الورقة» switches tabs and scrolls to the box.
- **Severity** is shown by the 4 px margin mark and a text label, never by color alone (`design.md`).
- **Upload** keeps the form and the progress on one screen, so the person sees the stages without a page change; the progress region is `aria-live="polite"`.
- **Reviewer queue** is a table on desktop and stacked cards on mobile. Before claiming, the reviewer sees only type, page count, top severity and waiting time.
- **Review editor:** clause cards on one side and the chat on the other on desktop; three tabs on mobile (البنود، المحادثة، الورقة).
- **Admin** sees totals and user accounts only, with no link to any document content.
- **Home** explains the steps as a numbered list because they are a real sequence.
- Dashed boxes marked ✎ are notes for the team, not interface text.

## Regenerate the PNGs

The screenshots were taken with headless Microsoft Edge over the DevTools protocol (Node 22, no packages). Any browser gives the same layout: open `wireframes.html?s=document&lang=en` at 390 px or 1280 px wide.
