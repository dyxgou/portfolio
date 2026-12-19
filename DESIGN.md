# Alejandro Páez · Hero design guide

## Intent

The hero should feel like a mathematics paper in light mode. White paper, dark text and a faint square grid give the Game of Life a place in the composition. The simulation reflects Alejandro’s interest in mathematics and gives visitors something to explore after they read the introduction.

<!-- Alejandro: “I want the portfolio to have a look about how mathematical papers are written, which is with white paper and black letters.” -->

## Copy and hierarchy

| Position | Copy                               | Visual priority |
| -------- | ---------------------------------- | --------------- |
| Greeting | Hey, I’m Alejandro.                | Second          |
| Headline | Forward Deployed Engineer          | First           |
| Motto    | I’m obsessed with how things work. | Third           |

Use Fraunces for the greeting and role. Use Inter for the motto, nav and controls. Keep the role as the single H1 and let it wrap naturally. Keep the copy left-aligned and vertically centered. The role stays broad enough to reflect Alejandro’s work across software engineering, including backend development. The motto carries the personal point of view.

Keep the five-cell glider beside the greeting and the short square-cell underline beneath **Engineer**. The glider takes one discrete step on hover. The cell motifs carry the Game of Life into the typography.

<!-- Alejandro: “I want that the first thing that is noticed is the forward deployment engineer title and my name.” -->
<!-- Alejandro: “I think that it is redundant to put the full stack development.” -->

## Layout and typography

- **Use explicit breakpoint sizes for the headline.** Use 48px at the base size, 50px from the hero breakpoint, 60px from `xl` and 72px from `2xl`. The step at half-screen width keeps the role from filling the text column with three oversized lines. Explicit sizes are easier for Alejandro to read and maintain.
- **Switch the composition at 900px.** Use the `hero` breakpoint defined as `56.25rem` in `src/styles/global.css`. At and above it, the introduction occupies the left half and the pattern sits on the right. Below it, leave room for the pattern beneath the introduction. Keep the CSS layout, canvas placement, mask and mouse hint aligned to this breakpoint.
- **Run the field to the visible edges of the hero.** The hero has a `100svh` minimum and can grow with the content. Its text gutters step from 16px to 24px to 40px. The tighter left gutter leaves more room for the simulation.
- **Use the gradient to protect readability.** Fade the field toward the copy. On wide screens, start the canvas at 43% of the hero width and reach full opacity at 67%. On narrow screens, start at 62% of the hero height and reach full opacity at 94%. The named constants in `LifeBackground.astro` define the stops. Keep the canvas sizing calculations and gradient declarations in the component’s scoped CSS. The desktop canvas has a crosshair and supports editing throughout the fade.

<!-- Alejandro: “i prefer to use media queries over the size text” and “not put all of that left padding so that we could have enough space for the simulation to happen”. -->

## Color and controls

Keep hero colors in the Tailwind `@theme` block in `src/styles/global.css`. The canvas reads the same semantic tokens.

| Token                    | Value     | Role                        |
| ------------------------ | --------- | --------------------------- |
| `--color-life-paper`     | `#FFFFFF` | Paper and nav surface       |
| `--color-life-ink`       | `#111111` | Headline and primary button |
| `--color-life-secondary` | `#525252` | Supporting text and nav     |
| `--color-life-grid`      | `#EBEBEB` | Grid lines                  |
| `--color-life-cell`      | `#757575` | Live cells and cell motifs  |

- **Keep the hero monochrome.** Use a black **Contact me** button with white text and a 10px corner radius. Link it to the existing email address and place it below the motto. Save the cobalt accent for later design work.
- **Keep the nav airy and shallow.** Put the Colombia label on the left and GitHub, LinkedIn and Resume on the right. Let the links wrap on narrow screens. Use 28px horizontal gaps at the base size and 36px from `sm`. Keep each link at least 44px high. Use horizontal padding on the nav surface at `sm` and above. The link targets supply the vertical space.

<!-- Alejandro: “the main colors are going to be the white and black” and “give it some separation and remove the masive py-n because it doesn't look proportional”. -->

## Motion

- **Animate the role once on entry.** Slide from `translateX(max(-40px, -0.6em))` to its resting position and fade from 65% to full opacity over 400ms. Use `cubic-bezier(0.23, 1, 0.32, 1)`. The longer entrance makes the movement easier to notice. Keep the greeting, motto and contact button steady during it.
- **Give “Engineer” a second beat.** Reveal the existing cell underline from left to right with `clip-path` over 500ms using `ease-out`. Start 250ms into the headline entrance. Leave the underline visible after it finishes so the emphasis persists.
- **Show the settled title and underline immediately with reduced motion.** The simulation starts paused. Let each generation supply the board's movement and keep the canvas free of an additional entrance effect.
- **Keep the motion rules together in scoped CSS in `src/components/Hero/Title.astro`.** Put keyframes, timing and the reduced-motion override in the same style block. Keep Tailwind in the markup for layout and typography. Alejandro finds the animation easier to read in CSS.

<!-- Alejandro: “it takes too short to be even noticed” and “it is easier to read using the normal CSS guideline”. -->

## Game of Life

- **Choose one random `.rle` pattern from `src/components/Life/Games` on page load.** Load and parse only the selected file. Reset restores the selected seed. The simulation advances one Conway generation every 200ms while playing.
- **Use the RLE header dimensions as the minimum board size.** Add 10 cells to each dimension, giving the 54×54 pattern a minimum 64×64 board. Measure the visible canvas and round up the column and row counts to cover its edges. Keep cells square and preserve the visual center of the pattern on resize. Carry forward cells that fit inside the resized board.
- **Keep editing direct.** A desktop left-click toggles one cell, including in the faded grid. Draw feedback immediately with a brief outline. On keyboard focus, arrow keys move the cell cursor, Space toggles the cell and Tab exits. Keep the foreground links and controls usable.
- **Keep mobile playback usable.** Retain Play, Pause and Reset and preserve native scrolling. Touch editing is a later decision.
- **Keep file decoding, simulation and rendering separate.** `parser.ts` exports the stateless, single-pass RLE decoder with module-level helpers. `life.ts` owns the Conway rules and bit-packed state. The `Canvas` class in `canvas.ts` owns rendering, resizing and input.

<!-- Alejandro: “the amount of cells should be as minimum as the game file specifies” and “keep the gradient but let me edit all of the blocks”. -->
