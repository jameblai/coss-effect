---
title: Segmented Control
description: A visual pattern for presenting related choices, navigation destinations, filters, or content views.
---

::ComponentPreview{name="p-radio-group-8"}

## About

A segmented control is a visual pattern, not a standalone behavior. `SegmentedControl` and `SegmentedControlItem` provide the presentation and the sliding indicator; the `element` you pass to each provides the semantics, keyboard interactions, and state model.

## Choose the right primitive

| Intent                            | Use                                           | Why                                                                   |
| --------------------------------- | --------------------------------------------- | --------------------------------------------------------------------- |
| Choose one value in a form        | [Radio Group](/docs/components/radio-group)   | Represents a mutually exclusive value and participates in form state. |
| Navigate to another URL or route  | Navigation links                              | Preserves link behavior, browser history, and `aria-current`.         |
| Apply an exclusive filter or mode | [Toggle Group](/docs/components/toggle-group) | Represents the pressed state of an action that may be cleared.        |
| Switch between related panels     | [Tabs](/docs/components/tabs)                 | Connects each tab to an associated content panel.                     |

Choose the primitive from the interaction first, then draw it with the segmented control. Visual similarity alone is not a reason to use Tabs or Toggle Group.

## Installation

::Installation{name="segmented-control"}

## Usage

::Snippet{name="segmented-control#import"}

::Snippet{name="segmented-control#periods"}

::Snippet{name="segmented-control#usage"}

The value is a field of your Model. The radio group asks to change it, and your `update` stores what was picked:

::Snippet{name="segmented-control#update"}

Behavior stays with the kit's component, in its `props` and `onEmit`, and an `href` goes on the link you pass as `element`. Use the kit's own `radioGroup.root` and `radioGroup.radio` rather than `RadioGroupRoot` and `Radio`, so the round radio and its indicator are not drawn.

The same composition works for navigation links:

::Snippet{name="segmented-control#navigation"}

And for an exclusive filter that may be cleared, with the kit's `ToggleGroup`. Its value is an array, empty when the filter is cleared:

::Snippet{name="segmented-control-filter#statuses"}

::Snippet{name="segmented-control-filter#usage"}

## API Reference

Both parts take `h` and their options, and return an element to chain attributes and children on. Both take a `class`.

### SegmentedControl

The segmented surface, with the sliding indicator behind its items.

| Option    | Type       | Default | Description                                                                     |
| --------- | ---------- | ------- | ------------------------------------------------------------------------------- |
| `element` | an element | `h.div` | The element to draw it on, for example the root of a `RadioGroup` or an `h.nav` |

### SegmentedControlItem

A single segment. Draws a `<button type="button">` by default.

| Option    | Type                        | Default     | Description                                                                                      |
| --------- | --------------------------- | ----------- | ------------------------------------------------------------------------------------------------ |
| `size`    | `"sm" \| "default" \| "lg"` | `"default"` | Controls the height and horizontal padding of the item. Pass the same to every item of a control |
| `element` | an element                  | `h.button`  | The element to draw it on, for example a radio or a link                                         |

An item is active when it has `data-checked` (Radio Group), `aria-current="page"` (links), or `data-pressed` (Toggle Group). The indicator slides to the active item over 200ms with an ease-in-out curve, moves at once when the user prefers reduced motion, and is hidden when no item is active. It is placed with CSS alone, so it is there in HTML from the server before any script runs. In a browser without CSS anchor positioning, the active item paints its own static pill instead. For navigation, the pill animates only when the control persists across route changes, such as in a shared layout; otherwise it appears in place on each page.

At the outside edges, the item padding and the surface’s inset combine to match the horizontal padding of the corresponding Button size. The surface is slightly taller than that Button to optically balance its inset selected item when the controls appear next to each other.

## Examples

### Small Radio Group

::ComponentPreview{name="p-radio-group-7"}

### Default Radio Group

::ComponentPreview{name="p-radio-group-8"}

### Large Radio Group

::ComponentPreview{name="p-radio-group-9"}

### Small Navigation

::ComponentPreview{name="p-navigation-2"}

### Default Navigation

::ComponentPreview{name="p-navigation-1"}

### Large Navigation

::ComponentPreview{name="p-navigation-3"}

## Related content

Use Tabs when each segment controls an associated content panel. Tabs have an indicator of their own and add orientation support and panel semantics, but share the segmented control’s sizes, icon layout, and indicator surface so both look the same.

::ComponentPreview{name="p-tabs-1"}
