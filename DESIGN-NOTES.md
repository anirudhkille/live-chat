# Live Chat Design Notes

## Starting point

The attached `DESIGN.md` was not present in the repository. I used the visual direction from the brief — one calm cyan accent, graphite ink, a white canvas, quiet geometry, generous white space — and adapted it into a product-ready system for chat, auth, settings, calls, and mobile.

Revision: the first pass read as a generic SaaS template (white canvas, zinc-grey neutrals, shadowed card grid, icon chips, eyebrow labels). The light canvas is now a faint warm paper tone with green-black ink, cards are flat with hairline borders, and the landing page is a headline with one real conversation preview followed by three plain statements. The brand blue stays reserved for actions and focus.

The result keeps the existing architecture: desktop sidebar on wide screens, bottom tabs on mobile, and the existing component structure. Styling is driven by shared tokens rather than screen-specific overrides.

## Design tokens

Canonical source: `design/tokens/tokens.ts`

- `design/tokens/web.css` — CSS variables, Tailwind v4 theme mapping, dark mode, motion, and elevation.
- `design/tokens/mobile.ts` — React Native palette derived from the same token source.
- `mobile/src/theme/use-app-theme.ts` — exposes the mobile palette on top of the shared tokens.

### Light palette

| Token               | Value     | Use                         |
| ------------------- | --------- | --------------------------- |
| `background`        | `#FAFAF7` | Page canvas (warm paper)    |
| `foreground`        | `#1C2420` | Primary ink (green-black)   |
| `card`              | `#FFFFFF` | Surfaces                    |
| `primary`           | `#0077B3` | Primary action and focus    |
| `primaryForeground` | `#FFFFFF` | Text on primary             |
| `primaryHover`      | `#006696` | Hover state                 |
| `primaryActive`     | `#005A85` | Pressed state               |
| `secondary`         | `#EEF1EC` | Secondary surfaces          |
| `muted`             | `#F1F3EE` | Quiet fills                 |
| `mutedForeground`   | `#5B6660` | Supporting text             |
| `accent`            | `#E4EEF5` | Selected and hover surfaces |
| `accentForeground`  | `#0B4F6C` | Text on accent              |
| `border` / `input`  | `#7F8A83` | Boundaries and controls     |
| `ring`              | `#0077B3` | Keyboard focus              |
| `link`              | `#0077B3` | Links                       |
| `destructive`       | `#B42318` | Destructive action          |
| `success`           | `#067647` | Online and success          |
| `warning`           | `#B54708` | Caution                     |

### Dark palette

| Token               | Value     | Use                         |
| ------------------- | --------- | --------------------------- |
| `background`        | `#0B1016` | Page and canvas             |
| `foreground`        | `#F2F5F7` | Primary ink                 |
| `card`              | `#111821` | Surfaces                    |
| `primary`           | `#5CC8F5` | Primary action and focus    |
| `primaryForeground` | `#06131C` | Text on primary             |
| `primaryHover`      | `#7AD5F8` | Hover state                 |
| `primaryActive`     | `#45B5E2` | Pressed state               |
| `secondary`         | `#17212B` | Secondary surfaces          |
| `muted`             | `#131C25` | Quiet fills                 |
| `mutedForeground`   | `#A7B0BA` | Supporting text             |
| `accent`            | `#12303F` | Selected and hover surfaces |
| `accentForeground`  | `#D5F1FC` | Text on accent              |
| `border`            | `#5B6775` | Boundaries                  |
| `input`             | `#6B7785` | Control borders             |
| `ring`              | `#5CC8F5` | Keyboard focus              |
| `destructive`       | `#FF8A80` | Destructive action          |
| `success`           | `#4ADE80` | Online and success          |
| `warning`           | `#FBBF24` | Caution                     |

### Beyond the source system

- Product states for inputs, lists, dialogs, empty/error/loading states, and focus-visible rings.
- Dark mode with intentionally chosen contrast, not an inverted light palette.
- Light elevation tokens and tighter, calm corner radii.
- Subtle 150–200 ms motion with a `prefers-reduced-motion` fallback.
- Mobile spacing, radii, 44 px touch target, and 16 px body typography tokens.
- Breakpoints at 360 / 768 / 1024 / 1280 px.

## Contrast verification

All pairs below meet WCAG 2.2 AA for their intended role: 4.5:1 for text and 3:1 for UI boundaries and large graphics.

### Light

| Pair                                | Ratio |
| ----------------------------------- | ----- |
| foreground / background             | 15.18 |
| foreground / card                   | 15.88 |
| mutedForeground / background        | 5.71  |
| mutedForeground / card              | 5.98  |
| mutedForeground / muted             | 5.35  |
| border / background                 | 3.42  |
| border / card                       | 3.58  |
| input / background                  | 3.42  |
| primary / background                | 4.68  |
| primary / card                      | 4.90  |
| primaryForeground / primary         | 4.90  |
| primaryForeground / primaryHover    | 6.29  |
| primaryForeground / primaryActive   | 7.50  |
| secondaryForeground / secondary     | 13.93 |
| accentForeground / accent           | 7.60  |
| destructive / background            | 6.29  |
| destructiveForeground / destructive | 6.57  |
| success / background                | 5.44  |
| warning / background                | 5.19  |

### Dark

| Pair                                | Ratio |
| ----------------------------------- | ----- |
| foreground / background             | 17.44 |
| foreground / card                   | 16.30 |
| mutedForeground / background        | 8.69  |
| mutedForeground / card              | 8.13  |
| mutedForeground / muted             | 7.83  |
| border / background                 | 3.31  |
| border / card                       | 3.10  |
| input / background                  | 4.18  |
| primary / background                | 10.03 |
| primary / card                      | 9.38  |
| primaryForeground / primary         | 9.87  |
| primaryForeground / primaryHover    | 11.36 |
| primaryForeground / primaryActive   | 8.02  |
| secondaryForeground / secondary     | 13.78 |
| accentForeground / accent           | 11.72 |
| destructive / background            | 8.36  |
| destructiveForeground / destructive | 8.00  |
| success / background                | 10.96 |
| warning / background                | 11.44 |

## Logo and icons

Files live in `assets/brand/`:

- `logo-mark.svg`, `logo-mark-dark.svg`, `logo-mark-mono.svg`, `logo-mark-mono-light.svg`
- `logo-wordmark.svg`, `logo-wordmark-dark.svg`
- `logo-lockup.svg`, `logo-lockup-dark.svg`, `logo-lockup-mono.svg`
- `favicon.ico`
- `icon-16.png`, `icon-32.png`, `icon-192.png`, `icon-512.png`, `icon-dark-512.png`
- `icon-maskable-512.png`, `app-icon-1024.png`, `app-icon-maskable-1024.png`
- `apple-touch-icon-180.png`
- `android-icon-foreground.png`, `android-icon-background.png`, `android-icon-monochrome.png`

**Rationale:** a rounded message pane contains an L-shaped corner and a single dot — one participant's opening mark and one message arriving.

**Clear space:** keep at least 25% of the mark height clear on all sides (minimum 4 px), and at least half a cap height around the wordmark. Minimum mark size is 16 px.

Web icons and manifest assets were replaced under `client/public/` and `client/src/app/`. Mobile icons were refreshed in `mobile/assets/`.

## Screen-by-screen before / after

### Web

- **Landing** — dense feature grid with mixed visual language → calm top bar with the new brand, one primary action, a restrained six-item overview, and a quiet sign-in close.
- **Auth** — floating card without product context → centered card with the Live Chat brand, clear heading hierarchy, 44 px controls, visible focus rings, and consistent spacing.
- **App shell** — small icon hit targets and compact tab bar → 44 px navigation controls, anchored desktop sidebar, taller mobile bottom navigation, and explicit active states.
- **Conversation list and thread** — tight rows and small text → comfortable 64 px rows, stronger name/preview hierarchy, accessible online indicator, clearer error and empty states, larger composer controls.
- **Settings** — dense action rows → spacious profile header, 48 px rows, readable supporting text, consistent destructive logout treatment.
- **Calls** — preserved existing call experience while inheriting the shared tokens and surface hierarchy.

### Mobile

- **Auth and login** — compact card and 14–15 px body copy → branded card, 16 px body copy, 48 px inputs and primary actions, improved labels and accessibility metadata.
- **Tabs and header** — small icon padding and 12 px labels → 44 px header actions, 64 px tab bar, consistent border and active color tokens.
- **Conversation list** — tight previews and hardcoded status green → 16 px names, clearer preview hierarchy, token-based online indicator, larger unread badge, 44 px actions, and helpful error/empty copy.
- **Settings** — compact rows and mixed font sizes → 56 px rows, 16 px labels, calmer section rhythm, shared palette, and consistent destructive treatment.
- **Chat and group screens** — inherit the updated shared palette, inputs, and touch target scale without changing messaging behavior.

## Accessibility and interaction

- Every interactive component uses visible `:focus-visible` outlines or ring styles; native controls retain their platform focus behavior.
- Touch targets are at least 44 × 44 px in navigation, forms, lists, and settings.
- Mobile base body and input text is 16 px, with system font scaling left enabled.
- Lists and buttons use semantic elements, roles, labels, and `aria-current` / selected-state cues; status is never communicated by color alone.
- Reduced-motion users get disabled transitions and animations on web.
