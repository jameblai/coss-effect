---
title: Toggle Group
description: Provides a shared state to a series of toggle buttons.
kit: ToggleGroup
---

::ComponentPreview{name="p-toggle-group-1"}

## Installation

::Installation{name="toggle-group"}

## Usage

::Snippet{name="toggle-group#import"}

::Snippet{name="toggle-group#usage"}

Which items are pressed is a field of your Model, an array of their values. The group reports the new array, and your `update` stores it:

::Snippet{name="toggle-group#update"}

## API Reference

`ToggleGroup` comes from the kit. The other parts come from `#ui/toggle-group`: each takes `h`, all but the separator take the `toggleGroup` your `view` is given, and each returns an element to chain attributes and children on. All take a `class`.

### ToggleGroup

The kit's component. It draws nothing itself: `view` returns a `ToggleGroupRoot`, with the items in it.

| Prop          | Type                              | Default        | Description                                                                                    |
| ------------- | --------------------------------- | -------------- | ---------------------------------------------------------------------------------------------- |
| `value`       | `string[]`                        | -              | The values of the pressed items. Required                                                      |
| `items`       | an array of `{ value, disabled }` | -              | Every item, in the order they are drawn. `disabled` is optional. Required                      |
| `multiple`    | `boolean`                         | `false`        | Whether several items can be pressed at once. Otherwise pressing an item releases the others   |
| `disabled`    | `boolean`                         | `false`        | Disables every item                                                                            |
| `orientation` | `"horizontal" \| "vertical"`      | `"horizontal"` | Which arrow keys move between the items. An outline group stacks its items when it is vertical |
| `loopFocus`   | `boolean`                         | `true`         | Whether the arrow keys go from the last item to the first                                      |

### ToggleGroupRoot

Root element around the items.

| Option    | Type                     | Default     | Description                                                                  |
| --------- | ------------------------ | ----------- | ---------------------------------------------------------------------------- |
| `variant` | `"default" \| "outline"` | `"default"` | `outline` joins the items into one bordered control. Give the items the same |

### ToggleGroupItem

Individual toggle button within the group. One that shows only an icon needs an `aria-label`.

| Option    | Type                        | Default     | Description                                                      |
| --------- | --------------------------- | ----------- | ---------------------------------------------------------------- |
| `value`   | `string`                    | -           | The `value` of its entry in the `items` prop. Required           |
| `variant` | `"default" \| "outline"`    | `"default"` | Controls the toggle styling. Pass the variant of the group       |
| `size`    | `"default" \| "sm" \| "lg"` | `"default"` | Controls the toggle size. Pass the same to every item of a group |
| `element` | an `h.button`               | `h.button`  | The button to draw it on, such as a `TooltipTrigger`             |

### ToggleGroupSeparator

Visual separator between the toggle buttons of an outline group. In a vertical group, lay it flat with `props: { orientation: "horizontal" }`.

## Examples

### Small Toggles

::ComponentPreview{name="p-toggle-group-2"}

### Large Toggles

::ComponentPreview{name="p-toggle-group-3"}

### With Outline Toggles

::ComponentPreview{name="p-toggle-group-4"}

### Vertical

::ComponentPreview{name="p-toggle-group-5"}

### Disabled

::ComponentPreview{name="p-toggle-group-6"}

### With Disabled Toggle

::ComponentPreview{name="p-toggle-group-7"}

### Multiple selection

::ComponentPreview{name="p-toggle-group-8"}

### With Tooltips

Each item has a tooltip of its own, in a wrapper without a box. The group styles only its own children, so an item in a wrapper takes two of their classes itself: `focus-visible:z-10`, which keeps its focus ring above its neighbors, and `pointer-coarse:after:min-w-auto`, which keeps its touch area off them.

::ComponentPreview{name="p-toggle-group-9"}

An outline group can't join items in a wrapper. There, call one `Tooltip` around the `ToggleGroup`, give each `TooltipTrigger` an `id`, and draw the popup beside the group, as in [Animated Tooltips](/docs/components/tooltip#animated-tooltips).
