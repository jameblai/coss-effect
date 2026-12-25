---
title: Tabs
description: A component for toggling between related panels on the same page.
kit: Tabs
---

::ComponentPreview{name="p-tabs-1"}

## Installation

::Installation{name="tabs"}

## Usage

::Snippet{name="tabs#import"}

::Snippet{name="tabs#usage"}

Which tab is active is a field of your Model. The tabs report the one the user picks, and your `update` stores it:

::Snippet{name="tabs#update"}

## API Reference

`Tabs` comes from the kit. The other parts come from `#ui/tabs`: each takes `h` and the `tabs` your `view` is given, and returns an element to chain attributes and children on. All take a `class`.

### Tabs

The kit's component. It draws nothing itself: `view` returns a `TabsRoot`, with the list and the panels in it.

| Prop              | Type                                           | Default        | Description                                                                                                                     |
| ----------------- | ---------------------------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `value`           | `string \| null`                               | -              | The `value` of the active tab, or `null` for none. Required                                                                     |
| `tabs`            | an array of `{ value, disabled, keepMounted }` | -              | Every tab, in the order they are drawn. `disabled` and `keepMounted` are optional. Required                                     |
| `orientation`     | `"horizontal" \| "vertical"`                   | `"horizontal"` | Lays the tabs out in a row or in a column, and decides which arrow keys move between them                                       |
| `activateOnFocus` | `boolean`                                      | `false`        | Whether the arrow keys activate a tab at once. Otherwise they only move the focus, and Enter or Space activates the focused tab |
| `loopFocus`       | `boolean`                                      | `true`         | Whether the arrow keys go from the last tab to the first                                                                        |
| `keepMounted`     | `boolean`                                      | `false`        | Keeps every panel in the page, hidden while its tab isn't active                                                                |

Its event is `Selected`, with the `value` of the tab to show.

### TabsRoot

Root element around the list and the panels, which stand beside each other when the tabs are vertical.

### TabsList

Container for the tabs. It also draws the indicator that slides to the active tab.

| Option    | Type                       | Default     | Description                |
| --------- | -------------------------- | ----------- | -------------------------- |
| `variant` | `"default" \| "underline"` | `"default"` | Controls the tabs styling. |

### TabsTab

Individual tab trigger. Also exported as `TabsTrigger`.

| Option    | Type                        | Default     | Description                                                                             |
| --------- | --------------------------- | ----------- | --------------------------------------------------------------------------------------- |
| `value`   | `string`                    | -           | The `value` of its entry in the `tabs` prop. Required                                   |
| `size`    | `"sm" \| "default" \| "lg"` | `"default"` | Controls the size of the tab. Pass the same to every tab of a list                      |
| `element` | an `h.button` or `h.a`      | `h.button`  | The element to draw it on: a link with its `href`, or a part such as a `TooltipTrigger` |

### TabsPanel

Content panel for each tab. It is `undefined` while its tab isn't active, unless it is kept mounted, so chain its children with `?.children`. Also exported as `TabsContent`.

| Option  | Type     | Description                                           |
| ------- | -------- | ----------------------------------------------------- |
| `value` | `string` | The `value` of its entry in the `tabs` prop. Required |

## Examples

For guidance on choosing between Tabs, Radio Group, Toggle Group, and navigation links, see [Segmented Control](/docs/components/segmented-control).

Tabs use the same optical sizing as segmented controls. The default surface is slightly taller than a Button of the same size so its inset active indicator remains visually balanced alongside adjacent controls.

### Small

::ComponentPreview{name="p-tabs-14"}

### Large

::ComponentPreview{name="p-tabs-15"}

### Underline Variant

::ComponentPreview{name="p-tabs-2"}

### Vertical Orientation

::ComponentPreview{name="p-tabs-3" class="**:data-[slot=preview]:w-full sm:**:data-[slot=preview]:max-w-80"}

### Underline with Vertical Orientation

::ComponentPreview{name="p-tabs-4" class="**:data-[slot=preview]:w-full sm:**:data-[slot=preview]:max-w-80"}
