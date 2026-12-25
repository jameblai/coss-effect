---
title: Context Menu
description: A menu that appears at the pointer on right click or long press.
kit: ContextMenu
---

::ComponentPreview{name="p-context-menu-1" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-sm"}

## Installation

::Installation{name="context-menu"}

## Usage

::Snippet{name="context-menu#import"}

::Snippet{name="context-menu#usage"}

Whether the menu and its submenu are open are fields of your Model. The menu asks to open and to close, and your `update` decides:

::Snippet{name="context-menu#update"}

`items` lists every item of the menu in the order they are drawn, with the text that typing matches. An item you draw finds its entry by `value`.

## API Reference

`ContextMenu` comes from the kit. The other parts come from `#ui/context-menu`: each takes `h`, all but `ContextMenuShortcut` take the `contextMenu` your `view` is given, and each returns an element to chain attributes and children on. All take a `class`.

### ContextMenu

The kit's component. It draws nothing itself: `view` returns one element, with the trigger and the popup in it. Spread `contextMenuDefaults` into its `props` for the placement of this design.

| Prop          | Type                                                   | Default    | Description                                                                                        |
| ------------- | ------------------------------------------------------ | ---------- | -------------------------------------------------------------------------------------------------- |
| `open`        | `boolean`                                              | -          | Whether the menu is open. Required                                                                 |
| `items`       | an array of `{ value, label, disabled, checked }`      | -          | Every item, the ones that open a submenu included. `disabled` and `checked` are optional. Required |
| `side`        | `"top" \| "bottom" \| "left" \| "right"`, among others | `"bottom"` | Side of the pointer to position the popup                                                          |
| `align`       | `"start" \| "center" \| "end"`                         | `"center"` | Alignment relative to the pointer, from `contextMenuDefaults`                                      |
| `sideOffset`  | `number`                                               | `4`        | Distance from the pointer in pixels, from `contextMenuDefaults`                                    |
| `alignOffset` | `number`                                               | `0`        | Offset along the alignment axis                                                                    |
| `disabled`    | `boolean`                                              | `false`    | Turns the menu off, and leaves the right click to the browser                                      |

Its events are `RequestedOpen`, `RequestedClose`, `Picked`, `Highlighted` and `Settled`. `Picked` has the `value` of the item that was pressed, and `checked`, its new state, for a checkbox or a radio item.

### ContextMenuTrigger

An area that opens the menu on right click or long press. Draws a `<div>`. It is a tab stop, so the Menu key and Shift+F10 open the menu too.

| Option    | Type       | Default | Description                                                                                                      |
| --------- | ---------- | ------- | ---------------------------------------------------------------------------------------------------------------- |
| `element` | an `h.div` | `h.div` | The element to draw it on. With several triggers, give each an `id` there: `RequestedOpen` has it as `triggerId` |

### ContextMenuPopup

Popup container that displays the menu content at the pointer. Draw it whether the menu is open or not.

What you chain goes on the scrolling list inside the box. Attributes of the box itself go on its `element`, an `h.div`.

### ContextMenuGroup

Groups related menu items.

| Option  | Type     | Description                                          |
| ------- | -------- | ---------------------------------------------------- |
| `group` | `string` | A name for the group, its own in this menu. Required |

### ContextMenuItem

Individual menu item.

| Option         | Type                         | Default     | Description                                                     |
| -------------- | ---------------------------- | ----------- | --------------------------------------------------------------- |
| `value`        | `string`                     | -           | The `value` of the item in the context menu's `items`. Required |
| `inset`        | `boolean`                    | `false`     | Adds left padding to align with items that have icons           |
| `variant`      | `"default" \| "destructive"` | `"default"` | Controls the item styling                                       |
| `closeOnClick` | `boolean`                    | `true`      | Whether the menu closes when the item is clicked                |

**Using `inset`:** When mixing items with and without icons, use `inset` on icon-less items to maintain alignment:

::Snippet{name="context-menu#inset"}

### ContextMenuLinkItem

Link menu item for navigation. It is an `<a>`, styled like `ContextMenuItem`.

| Option         | Type                         | Default     | Description                                                     |
| -------------- | ---------------------------- | ----------- | --------------------------------------------------------------- |
| `value`        | `string`                     | -           | The `value` of the item in the context menu's `items`. Required |
| `href`         | `string`                     | -           | Where the link leads                                            |
| `inset`        | `boolean`                    | `false`     | Adds left padding to align with items that have icons           |
| `variant`      | `"default" \| "destructive"` | `"default"` | Controls the item styling                                       |
| `closeOnClick` | `boolean`                    | `true`      | Whether the menu closes when the link is clicked                |

::Snippet{name="context-menu#link"}

### ContextMenuCheckboxItem

Checkbox menu item. It is on when its entry in the context menu's `items` has `checked: true`.

| Option         | Type                    | Default     | Description                                                     |
| -------------- | ----------------------- | ----------- | --------------------------------------------------------------- |
| `value`        | `string`                | -           | The `value` of the item in the context menu's `items`. Required |
| `variant`      | `"default" \| "switch"` | `"default"` | Display style - `switch` shows a toggle switch indicator        |
| `closeOnClick` | `boolean`               | `false`     | Whether the menu closes when the item is clicked                |
| `element`      | an `h.div`              | `h.div`     | The element to draw it on                                       |

What you chain goes on the label inside the item. Attributes of the item itself go on its `element`.

### ContextMenuRadioGroup

Groups radio menu items.

### ContextMenuRadioItem

Radio menu item. The chosen one is the one whose entry in the context menu's `items` has `checked: true`.

| Option         | Type       | Default | Description                                                     |
| -------------- | ---------- | ------- | --------------------------------------------------------------- |
| `value`        | `string`   | -       | The `value` of the item in the context menu's `items`. Required |
| `closeOnClick` | `boolean`  | `false` | Whether the menu closes when the item is clicked                |
| `element`      | an `h.div` | `h.div` | The element to draw it on                                       |

As in a `ContextMenuCheckboxItem`, what you chain goes on the label.

### ContextMenuGroupLabel

Label for a menu group.

| Option  | Type      | Default | Description                                                        |
| ------- | --------- | ------- | ------------------------------------------------------------------ |
| `group` | `string`  | -       | The `group` of the `ContextMenuGroup` it is the label of. Required |
| `inset` | `boolean` | `false` | Adds left padding to align with items that have icons              |

### ContextMenuSeparator

Visual separator between menu items.

### ContextMenuShortcut

Displays keyboard shortcut text, at the end of an item. It only shows the keys.

### ContextMenuSubTrigger

The item that opens a submenu. A submenu is the kit's `Menu`, drawn inside the popup, whose `view` returns this item and a `ContextMenuSubPopup` in one element. It takes the parts of both, `ContextMenuSubTrigger(h, contextMenu, submenu, { value: "share" })`.

| Option  | Type      | Default | Description                                                          |
| ------- | --------- | ------- | -------------------------------------------------------------------- |
| `value` | `string`  | -       | The `value` of the item in the `items` of the context menu. Required |
| `inset` | `boolean` | `false` | Adds left padding to align with items that have icons                |

These `props` of the submenu place it:

| Prop          | Type                           | Default   | Description                                                                                              |
| ------------- | ------------------------------ | --------- | -------------------------------------------------------------------------------------------------------- |
| `parentItem`  | `string`                       | -         | The `value` of the item that opens it, which makes the `Menu` a submenu                                  |
| `align`       | `"start" \| "center" \| "end"` | `"start"` | Alignment relative to the trigger                                                                        |
| `sideOffset`  | `number`                       | `0`       | Distance from the trigger in pixels                                                                      |
| `alignOffset` | `number`                       | `-5`      | Offset along the alignment axis, from `contextMenuSubDefaults`. Set it to `0` when `align` is `"center"` |

### ContextMenuSubPopup

Popup for submenu content. It takes the parts of the submenu, as its items do: `ContextMenuSubPopup(h, submenu)`. What you chain and its `element` work as in a `ContextMenuPopup`.

## Examples

### With Link

::ComponentPreview{name="p-context-menu-2" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-sm"}

### Nested Menu

::ComponentPreview{name="p-context-menu-3" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-sm"}

### With Checkbox

::ComponentPreview{name="p-context-menu-4" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-sm"}

### With Group Label

::ComponentPreview{name="p-context-menu-5" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-sm"}

### With Icons

::ComponentPreview{name="p-context-menu-6" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-sm"}

### With Radio Group

::ComponentPreview{name="p-context-menu-7" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-sm"}

### With Switch

`ContextMenuCheckboxItem` supports a `variant: "switch"` option that displays a decorative switch indicator instead of a checkmark. This is a purely visual variant — the component remains a checkbox item with the same functionality.

::ComponentPreview{name="p-context-menu-8" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-sm"}
