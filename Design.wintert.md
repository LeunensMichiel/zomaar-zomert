# Design.wintert.md

Visual language, tokens, and components for Zomaar Wintert, the small winter edition of Zomaar Zomert. Read [Design.md](Design.md) first: everything there about square corners, 2px black borders, sticker shadows, tilt, section layering, containers, spacing and motion also applies here. This file covers what is different.

## Direction

Après-ski collage. Same family as summer (torn paper, halftone, big capitals), but at night and in the snow.

1. **Night-blue base** with loud purple, turquoise and yellow pieces on top. Cream is the paper colour. No red, no pink.
2. **Two-edge torn paper.** Every snipper shows a second torn edge in a contrasting colour, offset like a shadow. This is the signature; summer tears are one flat colour.
3. **Patterned paper**: crosses, grid, halftone, ZZ monogram, checkerboard, 80s confetti, contour lines.
4. **Snow and ice hang off things**: letters, tracks, the top edge of a page.
5. **Après-ski objects**: ski goggles, beer, log and hammer, candy cane, ski tracks, snowflakes.

## How the brand is switched on

`data-brand="wintert"` overrides the semantic tokens for everything inside it. The winter layout sets it on `<html>`; a summer page can set it on one `<section>`. Summer is the default and needs no attribute.

`data-surface="paper"` inside a winter scope gives a cream block with dark text and readable links.

Tokens live in [styles/wintert.css](styles/wintert.css), imported by [app/globals.css](app/globals.css). Override semantic tokens (`--color-primary`), not scale slots (`--color-brand-500`): the semantic ones are already resolved on `:root`.

## Tokens

### Colour

`Collage.ai` is the source of truth. The poster, `Logo ZW.ai` and the Facebook banner use duller print versions; don't sample from those.

| Name      | Hex       | Token              | Component name | Shared with summer |
| --------- | --------- | ------------------ | -------------- | ------------------ |
| Black     | `#1a1a1a` | `gray-900`         | `ink`          | yes                |
| Navy      | `#193d6b` | `blue-900`         | `navy`         | yes                |
| Blue      | `#3b84db` | `blue-500`         | `blue`         | yes                |
| Yellow    | `#ffb600` | `yellow-400`       | `yellow`       | yes                |
| Turquoise | `#00dece` | `winter-turquoise` | `turquoise`    | no                 |
| Cream     | `#f2e4dc` | `winter-cream`     | `cream`        | no                 |
| Purple    | `#cd2eff` | `winter-purple`    | `purple`       | no                 |

- `winter-snow` (`#f9fbfc`), `winter-frost` (`#e6f0f5`) and `winter-ice` (`#d9e8ef`) are the three layers of a snow cap.
- `winter-purple-deep` (`#9b0fc6`) is not a brand colour. It exists only for small purple text and links on cream.

| Semantic token | Winter                | On paper             |
| -------------- | --------------------- | -------------------- |
| `background`   | navy                  | cream                |
| `foreground`   | white                 | black                |
| `card`         | cream, black text     |                      |
| `primary`      | purple, black text    |                      |
| `secondary`    | turquoise, black text |                      |
| `accent`       | yellow, black text    |                      |
| `link`         | turquoise             | `winter-purple-deep` |
| `link-hover`   | yellow                | navy                 |

### Contrast

WCAG AA needs 4.5, or 3.0 for large text.

| Text on background          | Ratio      | Use                  |
| --------------------------- | ---------- | -------------------- |
| White on navy               | 10.9       | anything             |
| Turquoise on navy           | 6.4        | links, emphasis      |
| Yellow on navy              | 6.2        | highlights           |
| Black on turquoise / yellow | 10.2 / 9.9 | anything             |
| Black on purple             | 4.5        | anything, only just  |
| Deep purple on cream        | 5.2        | links and small text |
| White on purple             | 3.9        | large text only      |
| Purple on cream             | 3.1        | large text only      |
| Purple on navy              | 2.8        | **never for text**   |
| White on turquoise          | 1.7        | **never**            |

### Gradients

| Utility                  | Component name | Stops                         |
| ------------------------ | -------------- | ----------------------------- |
| `bg-linear-apres-ski`    | `apres-ski`    | yellow to purple, downwards   |
| `bg-linear-ice`          | `ice`          | turquoise to navy, downwards  |
| `bg-linear-winter-night` | `winter-night` | black to blue, downwards      |
| `bg-linear-aurora`       | `aurora`       | purple to blue, up and across |

At most one gradient per section, as in summer.

### Type

| Utility             | Font               | Use                                                                     |
| ------------------- | ------------------ | ----------------------------------------------------------------------- |
| `font-headline`     | Londrina Solid 900 | Headings and big text: hero date, DJ names, tilted strips, the ski pass |
| `font-display`      | Oswald 700         | Buttons, navigation, form labels, facts and other small capitals        |
| `font-oswald-light` | Oswald 300         | Second voice next to bold capitals ("**DILBEEK,** SINT-ANNA-PEDE")      |
| `font-sans`         | Open Sans          | Body text                                                               |

`h1` to `h4` inside a winter scope get `font-headline` by themselves. Below about 2rem, use Oswald: Londrina 900 clogs up. Don't add `font-bold` to `font-headline`, it already sets its weight.

Londrina capitals are 12% lower and 9% narrower than Oswald at the same size, so set headlines about 10% larger than you would in Oswald. They sit in the middle of their line, so a coloured strip needs hardly any extra padding at the bottom.

Both winter fonts are loaded by [lib/wintert-fonts.ts](lib/wintert-fonts.ts). Oswald Light is its own font family there. **Don't add weight 300 to `Oswald` in `lib/fonts.ts`**: some summer text uses Oswald at weight 400, which shows as bold today and would switch to light. On a summer page, put `wintertFontVariables` in the `className` of the winter section; without it, headlines fall back to Oswald.

## Components

All in [components/wintert/](components/wintert/). `Snipper`, `SnowCap`, `WinterElement` and the patterns are **server-only**, like `<Doodle>`: render them in `page.tsx` and pass them into client trees as children. They are decorative and hidden from screen readers.

### `<WintertLogo>`

`variant`: `wordmark` or `mark`. Paints in `currentColor`. It doesn't link anywhere; wrap it yourself (on the summer site, link to `WINTERT_URL`).

White or very dark blue only, on a calm background. Never stretch, rotate or add effects. Keep clear space of half the height of the Z. These rules come from the Zomaar Zomert brand guide and are assumed to cover Wintert too.

These are the only two variants. The iced logo from the poster is not used on the website.

### `<Snipper>`

```tsx
<Snipper
  shape="mountain"
  color="purple"
  edge="yellow"
  pattern="crosses"
  patternColor="ink"
  className="absolute -right-10 bottom-0 h-60 w-auto"
/>
```

- `color`: any colour or gradient name above. `edge`: any colour; pick one that contrasts with both `color` and the background.
- `patternScale` multiplies the tile, `patternRotate` turns it.
- Size with a height utility plus `w-auto`.
- `turn` (0, 90, 180, 270) and `mirror` change which way the shape faces. `mirror` flips left and right after the turn.

| Shape    | File  | Shape       | File  |
| -------- | ----- | ----------- | ----- |
| `cliff`  | 15112 | `star`      | 16212 |
| `shard`  | 15212 | `mound`     | 16312 |
| `banner` | 15312 | `corner`    | 16412 |
| `step`   | 15412 | `slope`     | 16512 |
| `bend`   | 15512 | `flag`      | 16612 |
| `notch`  | 15612 | `ledge`     | 16712 |
| `blob`   | 15712 | `mountain`  | 16812 |
| `hill`   | 15812 | `icicle`    | 16912 |
| `peaks`  | 15912 | `strip`     | 17012 |
| `oval`   | 16012 | `badge`     | 14312 |
| `slide`  | 16112 | `ski-track` | 15012 |

`badge` and `ski-track` come from `bewerkte scheuren/`, the rest from `blanco scheuren/`. The overview page shows combinations based on the brand files.

#### Hard sides

Many shapes have straight sides. Those must run off a section or screen edge, or sit behind a tear; see the rule in [Design.md](Design.md#torn-pieces-and-cutouts-hide-the-hard-edges). `SNIPPER_HARD_SIDES` in [snipper-shapes.ts](components/wintert/snipper-shapes.ts) holds this list.

| Hard sides (before `turn`) | Shapes                                                    |
| -------------------------- | --------------------------------------------------------- |
| none, may float            | `badge`, `blob`, `oval`, `star`                           |
| bottom                     | `banner`, `mound`, `notch`, `peaks`, `ski-track`, `slide` |
| left and right             | `icicle`, `strip`                                         |
| top and right              | `corner`                                                  |
| top and left               | `flag`                                                    |
| bottom, left and right     | `hill`, `mountain`                                        |
| top, left and right        | `ledge`, `step`                                           |
| top, bottom and left       | `shard`, `slope`                                          |
| top, bottom and right      | `bend`, `cliff`                                           |

`notch` is the easiest one for a photo that grows out of a side: `turn={270}` docks right, `turn={270} mirror` docks left. Push it about 2vw past the screen edge, so its wavy end doesn't show.

### Patterns

Use them through `<Snipper pattern>`, or fill a `relative` section with `<WinterPattern pattern patternColor />`.

| Pattern                     | Source                  | Notes                                            |
| --------------------------- | ----------------------- | ------------------------------------------------ |
| `crosses`                   | Elementen 7412          |                                                  |
| `grid`                      | drawn                   |                                                  |
| `halftone`, `halftone-fine` | drawn                   | large and small dots                             |
| `monogram`                  | Elementen 7912          |                                                  |
| `checker`                   | drawn after 7012, 7112  |                                                  |
| `confetti`                  | bewerkte scheuren 1361  | `patternColor` only colours the round dots       |
| `memphis`                   | Elementen 7812          | purple image, always covers, can't be recoloured |
| `contours`                  | bewerkte scheuren 13712 |                                                  |

### `<SnowCap>`

`cap`: `fringe` (8112), `chunk` (8212), `drip` (8312), `drift` (8412), `ledge` (8512), `slab` (8612), `ridge` (8712). `ledge` is the widest and suits a full top edge with `h-auto w-full`.

### `<WinterElement>`

- Shapes, coloured with `color`: `snowflake-ring` (9212), `snowflake-burst` (9312), `snowflake-hex` (9712), `snowflake-diamond` (9812), `snowflake-branch` (10112), `star` (9112), and `candy-cane` (8812), which also takes `accent`.
- Fixed-colour illustrations from `public/assets/wintert/`: `beer-mug` (8912), `beer-glass` (9012), `goggles` (7312), `log` (6712), `hammer` (6812).

The large texture files on Drive are deliberately not in the repo. Draw halftone with `WinterPattern` instead: it is lighter and can be recoloured.

### Shared components with winter options

- `<Sticker color>`: `winter-purple`, `winter-turquoise`, `winter-cream`.
- `<Button variant>`: `winter-purple`, `winter-turquoise`. Black text.
- `<PaperTear color>`: `winter-purple`, `winter-turquoise`, `winter-cream`.
- `<LocaleSwitcher>` and `<GrainOverlay>` need no winter option.

Summer only: `HotGradient`, `MenuBackground`, `Doodle`, the footer and the navbar.

## Photos

In [public/assets/wintert/](public/assets/wintert/), taken from `05 Media/2026 Zomaar Wintert/` on the shared drive. Many show recognisable people, so choose deliberately, and never use photos of children.

- `cutouts/`: black-and-white halftone people with a rough white outline and one item left in colour, such as the ski goggles. Some stop dead where the photo ended; hide that flat side behind a snipper, a band or a section edge.
- `photos/`: colour photos as `<name>-sm.webp` (640w), `<name>-md.webp` (1080w) and `<name>-lg.webp` (1600w). Every photo needs all three. Make the medium one with `cwebp -m 6 -sharp_yuv -q 74 -resize 1080 0`.

## The page

[page.tsx](<app/(wintert)/[locale]/wintert/page.tsx>) is one ski run: a track is carved down the page while you scroll and ends at the ski pass with all the practical info. Date, line-up and start time live in [lib/wintert.ts](lib/wintert.ts); update them for a new edition.

**Hierarchy.** One thing leads per section. In the hero that is the logo, then the date in yellow, then time and price, then one button. Section titles stay smaller than the names, photos or objects they introduce, and body text grows with the screen (`md:text-[clamp(1.25rem,1.6vw,2.4rem)]`).

**Top bar.** See-through like the summer navbar, with the ZZ mark linking to Zomaar Zomert. That link fades out after scrolling, and the other links get a dark pill behind them.

**Stops.** Bar, food and après-ski are three sections with their own paper colour, so every photo has an edge to grow out of.

Building blocks in [\_components/](<app/(wintert)/[locale]/wintert/_components/>):

- `<SnowProvider>` lets snow fall over the page. `<SnowLedge>` collects it on the top edge of a `relative` parent, `<SnowText>` on the letters of one line of text. The pointer wipes it off. Falling flakes only drift aside a little when the pointer is close; they never follow it.
- `<Piste>` draws the track through every `<PistePoint>`. Place points next to text, not behind it. `data-piste-tunnel` marks a section that covers the track, `data-piste-low` one where the skier rides lower on the screen, so they stay in view under the gallery photos. The skier always passes behind the content, except in the frame marked `data-piste-pin` (the photo under the snow): there the track and the skier lie on top, and stand still while the frame is pinned. The skier is drawn twice for this, with the front one cut off at the top of that frame and just below the finish line, so they pass behind the photos above, under the snow and over the finish line. Text in that frame has to leave the right edge free. Titles differ in length per language, so check the track in all three, and hang a point inside the element it has to avoid when a percentage isn't safe. Both ends taper; the last point is covered by a pile of snow (`<SnowCap cap="ridge">`).
- `<BeerSkier>` is the mascot, drawn as inline SVG. `riggedSkier()` returns the function that poses it (lean, tuck, poles, scarf), so scrolling never re-renders React.
- Layers inside `<main>`: section background and paper (`z-0`), `<TornEdge>` (`z-1`), track (`z-10`), content (`z-20`), strips that lie across two sections (`z-30`), the skier in the pinned frame (`z-32`), the snow that hangs over it (`z-35`), falling snow (`z-40`), top bar (`z-50`). Don't put a `z-index` on a section, or its content can't rise above the track. Paper that hangs below its section stays at `z-0`, so the next section covers it.
- `<TornEdge>`, `<TornHem>`, `<UnderTear>`, `<BehindTear>`, `<Cutout>` and `<Drift>` live in [components/wintert/](components/wintert/), because the promo on the summer home page uses some of them too. `<TornEdge>` is the two-edge section break, `<TornHem>` the same tear hanging under a block such as a line-up band. `<UnderTear>` lets a piece run up to the tear of the section above, instead of stopping at the seam. `<BehindTear>` does the opposite at the bottom: its cutout stays above the track, but is cut off along the section's own tear. `<Cutout>`, `<TornPhoto>` and `<WintertPhoto>` show the photos (`<TornPhoto>` takes `turn` and `mirror` too, which turn the tear and not the photo); `<Drift>` adds collage depth.

Everything stands still with reduced motion, and nothing is hidden behind an animation or a game.

## Wintert inside a summer page

[wintert-promo.tsx](<app/(site)/[locale]/_components/wintert-promo.tsx>) on the summer home page is the reference: a print ad with a shouted headline on top and a cream sign-off strip with the logo, date and button. The whole ad is one link. It hides itself after `WINTERT_END`. It took the spot of the recap gallery; switch on “Show the recap” in the site settings in Sanity to bring that back (both can show together).

```tsx
<section data-brand="wintert" className={cn("relative", wintertFontVariables)}>
  <PaperTear edge="top" color="blue-500" />…
</section>
```

- Base styles, links, text selection and semantic utilities (`bg-background`, `bg-primary`) follow the scope.
- Components with fixed summer colours don't: `<Button variant="brand">` stays red. Use the winter options.
- Dialogs and toasts render outside the section and keep the summer look.
- `PaperTear` takes the neighbouring section's colour, as usual.
- Import winter components only in the page that uses them, never in a shared layout.

## Icons and share image

Static PNGs in [app/(wintert)/[locale]/wintert/](<app/(wintert)/[locale]/wintert/>). Don't replace them with generated `icon.tsx` routes: those have no dot in the path, so the proxy would rewrite them on the winter host. The favicon lives in `public/` rather than `app/`, because `app/favicon.ico` would also be listed on winter pages.

The icon is the round ZW collage, transparent outside the circle. The Apple icon puts the same circle on navy, because iOS fills transparency with black.
