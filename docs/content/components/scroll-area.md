---
title: Scroll Area
description: A native scroll container with custom scrollbars.
kit: ScrollArea
---

::ComponentPreview{name="p-scroll-area-1" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

## Installation

::Installation{name="scroll-area"}

## Usage

::Snippet{name="scroll-area#import"}

::Snippet{name="scroll-area#usage"}

## API Reference

### ScrollArea

The whole scroll area, drawn with custom scrollbars, which show on hover and while scrolling. Its content goes in the `children` option. Size it with `class`: it fills the place it is in unless you do.

| Option                 | Type                 | Default | Description                                                                                                                                                                                                             |
| ---------------------- | -------------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `children`             | an array of children | `[]`    | What scrolls                                                                                                                                                                                                            |
| `scrollFade`           | `boolean`            | `false` | Masks viewport edges so content fades in/out as you scroll                                                                                                                                                              |
| `scrollbarGutter`      | `boolean`            | `false` | Reserves space for the scrollbar while the content overflows, so that it doesn't cover the content                                                                                                                      |
| `fill`                 | `boolean`            | `false` | Applies `size-full` to the scroll area content wrapper so flex layouts (e.g. `mt-auto` footers) can fill the viewport height                                                                                            |
| `clampContentMinWidth` | `boolean`            | `true`  | Sets `min-width: 0` on the content wrapper to avoid spurious horizontal scrollbars in vertical layouts                                                                                                                  |
| `overscrollContain`    | `boolean`            | `false` | Prevents scroll chaining into parent scrollers when the viewport overflows                                                                                                                                              |
| `class`                | `string`             | -       | Classes for the box, that win over its own                                                                                                                                                                              |
| `element`              | an `h.div`           | `h.div` | The element to draw the box on, with attributes of yours                                                                                                                                                                |
| `key`                  | `string`             | -       | Tells the scroll areas apart when one view has more than one                                                                                                                                                            |
| `props`                | `ScrollAreaProps`    | -       | The props of the kit's scroll area: `overflowEdgeThreshold`, how many pixels are scrolled past before an edge counts as overflowing, `0` unless set. A number, or one for each of `xStart`, `xEnd`, `yStart` and `yEnd` |

### ScrollBar

One scrollbar with its thumb, for a scroll area you compose yourself from the kit's `ScrollArea`. It takes `h` and the `scrollArea` your `view` is given. `ScrollArea` draws both of its scrollbars for you.

| Option        | Type                         | Default      | Description                                                           |
| ------------- | ---------------------------- | ------------ | --------------------------------------------------------------------- |
| `orientation` | `"vertical" \| "horizontal"` | `"vertical"` | The axis it scrolls                                                   |
| `keepMounted` | `boolean`                    | `false`      | Draws it while the content fits too. Otherwise it is `undefined` then |
| `class`       | `string`                     | -            | Classes that win over its own                                         |

## Examples

### Scroll Fade

Use `scrollFade` to mask the viewport edges so content subtly fades in and out as you scroll, hinting that more content is available without adding extra UI chrome.

::ComponentPreview{name="p-scroll-area-4" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### Horizontal Scroll

::ComponentPreview{name="p-scroll-area-2"}

### Scrollbar Gutter

Enable `scrollbarGutter` to reserve space for the scrollbar when the content overflows, so that the bar never covers it.

::ComponentPreview{name="p-scroll-area-5"}

### Both Scrollbars

::ComponentPreview{name="p-scroll-area-3"}

### Fill viewport (flex layouts)

Use `fill` when the scroll area wraps a flex column that should stretch to the full viewport height, for example to pin a footer with `mt-auto` inside a sidebar. The built-in `SidebarContent` part already sets `fill`. Opt in yourself for custom layouts:

::Snippet{name="scroll-area#fill"}

Leave `fill` at the default (`false`) for content-sized areas such as lists, comboboxes, and dialogs where overflow should track child height.

### Overscroll contain

Use `overscrollContain` to stop wheel/touch scrolling from chaining into a parent scroller once the viewport hits its edge. Dialog, sheet, drawer, combobox, autocomplete, and sidebar already opt in. Set it yourself for custom nested scroll surfaces.

::Snippet{name="scroll-area#contain"}

Leave it at the default (`false`) for standalone scroll areas where natural scroll chaining is preferred.

### Content min-width

The kit's `ScrollArea` sets `min-width: fit-content` on the content wrapper, which often causes unwanted horizontal scroll in vertical lists and panels (dialogs, comboboxes, sidebars). `clampContentMinWidth` is on by default and applies `min-width: 0` to prevent that.

Horizontal scroll still works when children define their own width (e.g. `w-max`, table min-width). Set `clampContentMinWidth: false` only if horizontal scroll stops working and the child has no explicit width: rare cases like certain flex chains or long unbreakable inline text without overflow handling.
