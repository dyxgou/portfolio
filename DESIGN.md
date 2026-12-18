# Alejandro Páez · Portfolio design guide

Working draft · Light mode · First application: homepage hero

## What visitors should take away

Alejandro is a Forward Deployed Engineer specializing in full-stack development. He works with clients, makes architectural decisions and ships working systems. His curiosity about mathematics shapes how he builds software.

Conway’s Game of Life is the central visual idea. A visitor can read the introduction and contact Alejandro immediately. Someone who stays a little longer can change the simulation and see the consequences of a small decision.

## Design decisions and rationale

| Decision | Assessment | Constraint for the first draft |
| --- | --- | --- |
| Left-align the introduction | Keep. A stable left edge makes the name and role easy to scan while the eye can follow patterns on the right. | Use one continuous field. Leave clear space behind the copy as lines wrap. |
| Use white graph paper and black type | Keep. It recalls a mathematics paper and gives the grid a purpose. | Keep grid lines faint. Reserve the darkest ink for the words and primary action. |
| Make Life the full hero background | Keep. It shows Alejandro’s interest in mathematics through something visitors can explore. | Concentrate activity on the right. Remove meteors and pulsing type so only the simulation moves. |
| Preserve the introduction and all four actions | Keep. Visitors should understand the role and reach the work or contact Alejandro without exploring the simulation. | Give Contact me visual priority. Keep GitHub, LinkedIn and Resume visible and easy to scan. |
| Create one cell per mouse click | Keep with immediate feedback. An isolated cell dies at the next generation, sometimes before a visitor sees it. | Show the edit immediately and retain a brief outline at the clicked position. Offer Pause for building patterns. |
| Defer touch editing | Keep. A phone needs room for both reading and scrolling. | Ship a responsive layout with normal scrolling and usable controls before experimenting with touch input. |

Light mode comes first. Revisit the palette after seeing the monochrome draft. Dark mode and the Redis article are outside this pass.

## Proposed visual system

Treat these values as starting points for the first visual draft. Review them together on a narrow phone and a laptop before adopting them across the site.

| Role | Starting value | Application |
| --- | --- | --- |
| Paper | `#FFFFFF` | Page and hero surface |
| Ink | `#111111` | Headings, prose, primary action and focus rings |
| Secondary ink | `#525252` | Captions and supporting text |
| Grid | `#EBEBEB` | Decorative graph lines and section rules |
| Live cells | `#757575` | Active field away from the copy |
| Action Blue | `#2F5BEA` | Color selected for called to action

Define semantic colors once in the existing Tailwind `@theme` block in `src/styles/global.css`. Start with scoped names such as `--color-life-paper` and `--color-life-cell`. Read the resolved CSS properties in the canvas renderer. Keep palette values out of TypeScript and component markup. Leave shared article colors untouched. A warmer paper and muted orange cells remain an optional later comparison.

Use the existing font assets. Set the role in Fraunces Semibold at 36–72px with tight leading. Use a smaller Fraunces Light greeting and Inter for the supporting line. Use Inter at 17–20px with 1.5 line height for prose and controls. Reserve Source Code Pro at 13–14px for actual simulation data or code. Keep paragraphs around 60–70 characters wide.

Use an 8px spacing unit, 16px phone gutters and 24–40px wider hero gutters. The field spans the full hero width. Use square cells, fine rules, flat surfaces and 4px corners on controls. Avoid enclosing every section in a separate rounded panel.

## Hero composition

### Reading order

1. **Header.** Keep the Colombia label. Align GitHub, LinkedIn and Resume on the right as quiet text links with generous targets. Preserve the URLs in `src/components/Nav.astro` and the existing PDF.
2. **Introduction.** Center the introduction vertically within the hero and keep the copy left-aligned at every width. Set the greeting above the role. Give the role the strongest visual weight, then the greeting and the supporting line. Use a five-cell glider by the name and a short cell underline beneath the role. Preserve the conversational greeting and avoid interrupting the sentence with logos.
3. **Contact.** Place one black Contact me button with lightly rounded corners under the introduction, linked to `mailto:alejandrofullstack@proton.me`. Retain Copy email beside it with an accessible label and confirmation. Consolidate the duplicate email links.
4. **Simulation.** Let the most active patterns occupy the open right side. Keep Pause / Play and Reset close to the field at its lower edge. Label the playback action “Play” when paused to distinguish it from the résumé link.

Suggested copy, with line breaks determined by available width:

> Hey, I’m Alejandro.
>
> **Forward Deployed Engineer**
>
> I’m obsessed with how things work.

### Full-height hero

Let the simulation fill the hero’s entire `Section` from edge to edge. Give the hero a minimum height of `100svh`, accounting for outer page padding, and let it grow with the content. Size the canvas to the section so it ends where Projects begins. Keep this sizing local to the hero.

A full field makes the page feel like one sheet of graph paper. A right-only canvas would create a visible split. To keep the introduction prominent, seed most movement in the right half and leave only faint grid lines near the left margin.

### Reading area

Fade the grid and cells to white around the actual text and control bounds. Continue computing the whole field underneath. Allow editing throughout the grid, including the faded area. Use a soft transition so the field reads as one sheet of paper. Let content determine minimum hero height so enlarged text can expand it.

### Phones

Keep the copy left-aligned. Let the three links wrap onto a second header row instead of inheriting the current hidden mobile navigation. Leave a shallow open area below the contact action where visitors can watch the same simulation. Keep Play, Pause and Reset available and hide mouse-specific hints. Preserve native scrolling and zoom.

For later exploration, try a larger logical grid with one cell per tap first. A second option is an explicit drawing mode with a small brush. Test a fixed footprint before adapting it to contact width, which varies across devices. Keep the brush opt-in so ordinary scrolling never changes the board.

## Simulation behavior

- **Opening frame.** Start with a few recognizable patterns, including a glider with open space ahead. Use a repeatable seed so Reset restores the same composition. Check that the first minute stays interesting without becoming dense.
- **Pace.** Start at one discrete generation every 400ms. No pointer trails or automatic changes on hover.
- **Desktop editing.** Show a subtle outline over the target square and a short cue, “Click to toggle a cell.” One click flips a cell between alive and dead. Never seed a whole pattern from a click. Ignore drags, text selection and foreground controls.
- **Feedback.** Render immediately. Keep a thin outline for about 300ms even if the cell dies. The outline is separate from simulation state. Never change the rules or pause automatically. While paused, edits persist until playback resumes.
- **Keyboard.** Offer a focusable field with a visible cell cursor. Arrow keys move it, Space toggles a cell and Tab exits. Handle keys only while the field has focus. Give playback and reset controls visible focus and targets of at least 44px square.
- **Motion preferences.** Start paused for reduced motion. Pause computation offscreen or in a hidden tab. Resume only if previously running. Never announce each generation to screen readers.
- **Fallback.** Without JavaScript, the introduction and links remain usable. Hide unavailable simulation controls.

## Carrying the identity through the portfolio

Reuse the type hierarchy, white surface, square geometry and whitespace. Keep continuous motion concentrated in the hero. Project imagery and writing should have room to stand on their own. A small static glider can sign the footer. Use it sparingly.

Keep the existing About Me passage connecting mathematics, Redis and language development. Ask Alejandro what he first saw in Life that changed his approach to programming before writing that story in his voice.

## Implementation notes for the first draft

The current canvas draws a short strip. Each 400ms redraw toggles random bits. Preserve the compact Uint32Array representation in src/components/Canvas/grid.ts and separate initialization, generation updates and rendering.

Read all eight neighbors from the current board. A live cell survives with two or three neighbors. A dead cell becomes live with exactly three. Write into a cleared second bitset and swap once per generation. Validate with a stable block, a period-two blinker and a glider that moves one diagonal cell after four generations.

Size the grid to the hero container. Reallocate both buffers when the row or column count changes and preserve the overlapping area. Keep display pixel density independent of the logical grid. Scope the new behavior to the hero because Projects also uses the current Canvas component.

## First draft review

- Can a visitor read the name, role and personal phrase without waiting for the field to move?
- Are GitHub, LinkedIn, Resume and Contact me accessible on narrow screens and with enlarged text?
- Is Life recognizable at first glance, with space to track a glider away from the text?
- Can a visitor see a single click take effect even just before a generation changes?
- Does the page still work with motion reduced and with JavaScript disabled?

Review the static composition first. Tune cell scale, contrast and pace against a running board before extending this system to other sections.
