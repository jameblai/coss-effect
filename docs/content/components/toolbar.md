---
title: Toolbar
description: A container for grouping a set of buttons and controls.
kit: Toolbar
---

::ComponentPreview{name="p-toolbar-1"}

## Installation

::Installation{name="toolbar"}

## Usage

::Snippet{name="toolbar#import"}

::Snippet{name="toolbar#usage"}

The toolbar is one stop in the Tab order, and the arrow keys move between its items. It has no state for you to keep and no events: each control in it reports its own.

## API Reference

`Toolbar` comes from the kit. The other parts come from `#ui/toolbar`: each takes `h` and the `toolbar` your `view` is given, and returns an element to chain attributes and children on. All take a `class`.

### Toolbar

The kit's component. It draws nothing itself: `view` returns the bar, a `ToolbarRoot`, with a flex layout. Name it with an `aria-label`.

| Prop          | Type                                     | Default        | Description                                                                                                                                             |
| ------------- | ---------------------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `items`       | an array of `{ value, disabled, group }` | -              | Every button, link and input, in the order they are drawn. `disabled` is optional, and so is `group`, the `value` of the group it is drawn in. Required |
| `groups`      | an array of `{ value, disabled }`        | -              | Every `ToolbarGroup` you draw                                                                                                                           |
| `disabled`    | `boolean`                                | `false`        | Disables every button and input                                                                                                                         |
| `orientation` | `"horizontal" \| "vertical"`             | `"horizontal"` | Which arrow keys move between the items. The bar stays a row: for a column, give it the class `flex-col`                                                |
| `loopFocus`   | `boolean`                                | `true`         | Whether the arrow keys go from the last item to the first                                                                                               |

A disabled item still takes the focus, unless its entry has `focusableWhenDisabled: false`. A link is never disabled.

### ToolbarGroup

Groups related toolbar items, which can be disabled together.

| Option  | Type     | Description                                                  |
| ------- | -------- | ------------------------------------------------------------ |
| `value` | `string` | The `value` of its entry in the toolbar's `groups`. Required |

### ToolbarButton

Button within the toolbar, without a look of its own. Pass it to a `Button` or a `Toggle` as its `element`, or give it the trigger of a popup as its own `element`.

| Option    | Type          | Default    | Description                                                                                  |
| --------- | ------------- | ---------- | -------------------------------------------------------------------------------------------- |
| `value`   | `string`      | -          | The `value` of its entry in the toolbar's `items`. Required                                  |
| `element` | an `h.button` | `h.button` | The element to draw it on, such as a `ToggleGroupItem`, a `SelectTrigger` or a `MenuTrigger` |

A menu or a select opened by the button needs to know when the button is disabled: give it `disabled: toolbar.isDisabled("font")` in its own `props`.

### ToolbarSeparator

Visual separator between toolbar items.

### ToolbarLink

Link within the toolbar. It is an `<a>`: chain its `href`.

| Option  | Type     | Description                                                 |
| ------- | -------- | ----------------------------------------------------------- |
| `value` | `string` | The `value` of its entry in the toolbar's `items`. Required |

A text field in the toolbar is a `ToolbarInput`, an `<input>` with the same option. The arrow keys move its caret first, so make it the last item.
