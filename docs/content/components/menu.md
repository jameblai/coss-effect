---
title: Menu
description: A list of actions in a dropdown, enhanced with keyboard navigation.
kit: Menu
---

::ComponentPreview{name="p-menu-1"}

## Installation

::Installation{name="menu"}

## Usage

::Snippet{name="menu#import"}

::Snippet{name="menu#usage"}

Whether the menu and its submenu are open, and which items are checked, are fields of your Model. The menu reports what the user asks for, and your `update` decides:

::Snippet{name="menu#update"}

`items` lists every item of the menu in the order they are drawn, with the text that typing matches. An item you draw finds its entry by `value`.

## API Reference

`Menu` comes from the kit. The other parts come from `#ui/menu`: each takes `h`, all but `MenuShortcut` take the `menu` your `view` is given, and each returns an element to chain attributes and children on. All take a `class`.

### Menu

The kit's component. It draws nothing itself: `view` returns one element, with the trigger and the popup in it. Spread `menuDefaults` into its `props` for the placement of this design.

| Prop          | Type                                                   | Default    | Description                                                                                           |
| ------------- | ------------------------------------------------------ | ---------- | ----------------------------------------------------------------------------------------------------- |
| `open`        | `boolean`                                              | -          | Whether the menu is open. Required                                                                    |
| `items`       | an array of `{ value, label, disabled, checked }`      | -          | Every item, the ones that open a submenu included. `disabled` and `checked` are optional. Required    |
| `side`        | `"top" \| "bottom" \| "left" \| "right"`, among others | `"bottom"` | Side of the trigger to position the popup                                                             |
| `align`       | `"start" \| "center" \| "end"`                         | `"center"` | Alignment relative to the trigger                                                                     |
| `sideOffset`  | `number`                                               | `4`        | Distance from the trigger in pixels, from `menuDefaults`                                              |
| `alignOffset` | `number`                                               | `0`        | Offset along the alignment axis                                                                       |
| `triggerId`   | `string`                                               | -          | With several triggers, the `id` of the one the menu is open for. `RequestedOpen` carries the same one |

Its events are `RequestedOpen`, `RequestedClose`, `Picked`, `Highlighted`, `RequestedQuery` and `Settled`. `Picked` has the `value` of the item that was pressed, and `checked`, its new state, for a checkbox or a radio item.

### MenuTrigger

Trigger button that opens the menu. It has no look of its own: pass it to a button, `Button(h, { element: MenuTrigger(h, menu) })`. Also exported as `DropdownMenuTrigger`.

| Option        | Type          | Default    | Description                                                               |
| ------------- | ------------- | ---------- | ------------------------------------------------------------------------- |
| `openOnHover` | `boolean`     | `false`    | Opens the menu when the pointer rests on the trigger                      |
| `delay`       | `number`      | `100`      | With `openOnHover`, the milliseconds before the menu opens                |
| `closeDelay`  | `number`      | `0`        | With `openOnHover`, the milliseconds before it closes                     |
| `disabled`    | `boolean`     | `false`    | Turns the trigger off. Pass it to the button too, for its look            |
| `element`     | an `h.button` | `h.button` | The element to draw it on. With several triggers, give each an `id` there |

A trigger in another part of the page is the kit's `MenuTrigger`. Give the menu an `id` in its `props`, and the trigger the same `popupId`. The trigger's own `id` is the menu's `triggerId`, which places the menu beside it.

### MenuPopup

Popup container that displays the menu content. Draw it whether the menu is open or not. Also exported as `DropdownMenuContent`.

What you chain goes on the scrolling list inside the box. Attributes of the box itself go on its `element`, an `h.div`.

### MenuGroup

Groups related menu items. Also exported as `DropdownMenuGroup`.

| Option  | Type     | Description                                          |
| ------- | -------- | ---------------------------------------------------- |
| `group` | `string` | A name for the group, its own in this menu. Required |

### MenuItem

Individual menu item. Also exported as `DropdownMenuItem`.

| Option         | Type                         | Default     | Description                                             |
| -------------- | ---------------------------- | ----------- | ------------------------------------------------------- |
| `value`        | `string`                     | -           | The `value` of the item in the menu's `items`. Required |
| `inset`        | `boolean`                    | `false`     | Adds left padding to align with items that have icons   |
| `variant`      | `"default" \| "destructive"` | `"default"` | Controls the item styling                               |
| `closeOnClick` | `boolean`                    | `true`      | Whether the menu closes when the item is clicked        |

**Using `inset`:** When mixing items with and without icons, use `inset` on icon-less items to maintain alignment:

::Snippet{name="menu#inset"}

### MenuLinkItem

Link menu item for navigation. It is an `<a>`, styled like `MenuItem`.

| Option         | Type                         | Default     | Description                                             |
| -------------- | ---------------------------- | ----------- | ------------------------------------------------------- |
| `value`        | `string`                     | -           | The `value` of the item in the menu's `items`. Required |
| `href`         | `string`                     | -           | Where the link leads                                    |
| `inset`        | `boolean`                    | `false`     | Adds left padding to align with items that have icons   |
| `variant`      | `"default" \| "destructive"` | `"default"` | Controls the item styling                               |
| `closeOnClick` | `boolean`                    | `true`      | Whether the menu closes when the link is clicked        |

::Snippet{name="menu#link"}

### MenuCheckboxItem

Checkbox menu item. It is on when its entry in the menu's `items` has `checked: true`. Also exported as `DropdownMenuCheckboxItem`.

| Option         | Type                    | Default     | Description                                              |
| -------------- | ----------------------- | ----------- | -------------------------------------------------------- |
| `value`        | `string`                | -           | The `value` of the item in the menu's `items`. Required  |
| `variant`      | `"default" \| "switch"` | `"default"` | Display style - `switch` shows a toggle switch indicator |
| `closeOnClick` | `boolean`               | `false`     | Whether the menu closes when the item is clicked         |
| `element`      | an `h.div`              | `h.div`     | The element to draw it on                                |

What you chain goes on the label inside the item. Attributes of the item itself go on its `element`.

### MenuRadioGroup

Groups radio menu items. Also exported as `DropdownMenuRadioGroup`.

### MenuRadioItem

Radio menu item. The chosen one is the one whose entry in the menu's `items` has `checked: true`. Also exported as `DropdownMenuRadioItem`.

| Option         | Type       | Default | Description                                             |
| -------------- | ---------- | ------- | ------------------------------------------------------- |
| `value`        | `string`   | -       | The `value` of the item in the menu's `items`. Required |
| `closeOnClick` | `boolean`  | `false` | Whether the menu closes when the item is clicked        |
| `element`      | an `h.div` | `h.div` | The element to draw it on                               |

As in a `MenuCheckboxItem`, what you chain goes on the label.

### MenuGroupLabel

Label for a menu group. Also exported as `DropdownMenuLabel`.

| Option  | Type      | Default | Description                                                 |
| ------- | --------- | ------- | ----------------------------------------------------------- |
| `group` | `string`  | -       | The `group` of the `MenuGroup` it is the label of. Required |
| `inset` | `boolean` | `false` | Adds left padding to align with items that have icons       |

### MenuSeparator

Visual separator between menu items. Also exported as `DropdownMenuSeparator`.

### MenuShortcut

Displays keyboard shortcut text, at the end of an item. It only shows the keys. Also exported as `DropdownMenuShortcut`.

### MenuSubTrigger

The item that opens a submenu. A submenu is another `Menu`, drawn inside the popup, whose `view` returns this item and a `MenuSubPopup` in one element. It takes both menus, `MenuSubTrigger(h, menu, submenu, { value: "share" })`. Also exported as `DropdownMenuSubTrigger`.

| Option  | Type      | Default | Description                                                        |
| ------- | --------- | ------- | ------------------------------------------------------------------ |
| `value` | `string`  | -       | The `value` of the item in the `items` of the outer menu. Required |
| `inset` | `boolean` | `false` | Adds left padding to align with items that have icons              |

These `props` of the submenu differ from the ones of a menu:

| Prop          | Type                           | Default   | Description                                                                                       |
| ------------- | ------------------------------ | --------- | ------------------------------------------------------------------------------------------------- |
| `parentItem`  | `string`                       | -         | The `value` of the item that opens it, which makes the `Menu` a submenu                           |
| `align`       | `"start" \| "center" \| "end"` | `"start"` | Alignment relative to the trigger                                                                 |
| `sideOffset`  | `number`                       | `0`       | Distance from the trigger in pixels                                                               |
| `alignOffset` | `number`                       | `-5`      | Offset along the alignment axis, from `menuSubDefaults`. Set it to `0` when `align` is `"center"` |

### MenuSubPopup

Popup for submenu content. It takes the parts of the submenu, as its items do: `MenuSubPopup(h, submenu)`. What you chain and its `element` work as in a `MenuPopup`. Also exported as `DropdownMenuSubContent`.

## Examples

### Open on Hover

::ComponentPreview{name="p-menu-2"}

### With Checkbox

::ComponentPreview{name="p-menu-3"}

### With Switch

`MenuCheckboxItem` supports a `variant: "switch"` option that displays a decorative switch indicator instead of a checkmark. This is a purely visual variant - the component remains a checkbox item with the same functionality.

::ComponentPreview{name="p-menu-9"}

### With Radio Group

::ComponentPreview{name="p-menu-4"}

### With Link

::ComponentPreview{name="p-menu-5"}

### With Group Label

::ComponentPreview{name="p-menu-6"}

### Nested Menu

::ComponentPreview{name="p-menu-7"}

### Close on Click

::ComponentPreview{name="p-menu-8"}

### Open a Dialog

::ComponentPreview{name="p-dialog-2"}
