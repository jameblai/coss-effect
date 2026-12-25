---
title: Group
description: A component for visually grouping a series of controls.
---

::ComponentPreview{name="p-group-1"}

## Installation

::Installation{name="group"}

## Usage

::Snippet{name="group#import"}

::Snippet{name="group#usage"}

## Accessibility

- The `Group` component has the `role` attribute set to `group`.
- Use `Tab` to navigate between the controls in the group.
- Use `aria-label` or `aria-labelledby` to label the group.

::Snippet{name="group#label"}

### Group vs ToggleGroup

- Use the `Group` component when you want to group controls that perform an action.
- Use the `ToggleGroup` component when you want to group controls that toggle a state.

## API Reference

Each part takes `h` and returns an element to chain attributes on, and children on `Group` and `GroupText`. Each takes a `class`, whose classes win over the part's own. The parts are also exported as `ButtonGroup`, `ButtonGroupSeparator` and `ButtonGroupText`.

### Group

The `Group` component is a container that visually groups a series of related controls together with consistent styling.

| Option        | Type                         | Default        |
| ------------- | ---------------------------- | -------------- |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` |

::Snippet{name="group#group"}

Nest multiple groups to create complex layouts with spacing. See the [nested groups](#nested-groups) example for more details.

::Snippet{name="group#nested"}

Every control has to be a child of the group itself, with no element around it. For a button that opens a popup, call the kit's component around the group and return the group from its `view`, with the trigger and the popup both in it, as in [With Menu](#with-menu). A `Select` or a `Combobox` with a `name` puts an element around itself: leave the `name` out, and draw a hidden input outside the group.

`groupVariants` returns the group's classes as a string, for another element that should join its children the same way. It takes `orientation` and `class`.

### GroupSeparator

The `GroupSeparator` component visually divides controls within a group.

| Option    | Type             | Default                       | Description                                                   |
| --------- | ---------------- | ----------------------------- | ------------------------------------------------------------- |
| `props`   | `SeparatorProps` | `{ orientation: "vertical" }` | The `orientation` of the line, `"horizontal"` or `"vertical"` |
| `element` | an `h.div`       | `h.div`                       | The element to draw it on                                     |

::Snippet{name="group#group"}

The line lies across the group, so in a vertical group it is horizontal:

::Snippet{name="group#vertical"}

**Note:** `GroupSeparator` is required between all controls, including outline buttons. This ensures consistent visual hierarchy and focus states.

### GroupText

Use this component to display text within a group, such as labels or prefixes.

| Option    | Type        | Default | Description               |
| --------- | ----------- | ------- | ------------------------- |
| `element` | any element | `h.div` | The element to draw it on |

::Snippet{name="group#text"}

Use the `element` option to draw the text on another element, for example a label.

::Snippet{name="group#text-label"}

## Examples

### With Input

::ComponentPreview{name="p-group-2"}

### Small Size

::ComponentPreview{name="p-group-3"}

### Large Size

::ComponentPreview{name="p-group-4"}

### With Disabled Button

::ComponentPreview{name="p-group-5"}

### With Default Buttons

::ComponentPreview{name="p-group-6"}

### With Start Labeled Text

::ComponentPreview{name="p-group-7"}

### With End Text

::ComponentPreview{name="p-group-8"}

### Vertical

::ComponentPreview{name="p-group-9"}

### Nested Groups

::ComponentPreview{name="p-group-10"}

### With Popup

::ComponentPreview{name="p-group-11"}

### With Input Group

::ComponentPreview{name="p-group-12"}

### With Menu

::ComponentPreview{name="p-group-13"}

### With Select

::ComponentPreview{name="p-group-14"}
