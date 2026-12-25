---
title: Drawer
description: A panel that slides in from the edge of the screen with swipe gestures, snap points, and nested drawer support.
kit: Drawer
---

::ComponentPreview{name="p-drawer-1"}

## Installation

::Installation{name="drawer"}

## Usage

::Snippet{name="drawer#import"}

::Snippet{name="drawer#usage"}

Whether the drawer is open is a field of your Model. The drawer asks to open and to close, and your `update` decides:

::Snippet{name="drawer#update"}

## API Reference

`Drawer` comes from the kit. The other parts come from `#ui/drawer`: each takes `h`, most take the `drawer` your `view` is given, and all but `DrawerPanel` and `DrawerMenuCheckboxItem` return an element to chain attributes on. All but `DrawerPortal` and `DrawerContent` take a `class`.

### Drawer

The kit's component. It draws nothing itself: `view` returns one element, with the trigger and the popup in it. `props` takes `open`, and options such as `modal`, `snapPoints`, `snapPoint` and `snapToSequentialPoints`.

Spread `drawerDefaults` into the `props`. It sets the edge of the screen the drawer opens from, and the direction of the swipe that closes it:

| Argument    | Type                                     | Default    | Description                                                                                                           |
| ----------- | ---------------------------------------- | ---------- | --------------------------------------------------------------------------------------------------------------------- |
| `position`  | `"right" \| "left" \| "top" \| "bottom"` | `"bottom"` | Controls which edge the drawer opens from. Sets the kit's `swipeDirection`, which the other parts read the edge from  |
| `direction` | `"ltr" \| "rtl"`                         | `"ltr"`    | In an object, as the second argument. In a right-to-left page, set `"rtl"` and give `DrawerPopup` the same `position` |

**Example:**

::Snippet{name="drawer#positions"}

With `snapPoints`, keep the `snapPoint` in your Model and store the one that `Snapped` reports. Snap points only work for bottom drawers.

### DrawerTrigger

Trigger button that opens the drawer. It has no look of its own: pass it to a button, `Button(h, { element: DrawerTrigger(h, drawer) })`. With several, give each an `id` through its own `element`: `RequestedOpen` reports it as the `triggerId`.

A trigger in another part of the page is the kit's `DialogTrigger`, as a drawer is a dialog. Give the drawer an `id` in its `props`, and the trigger the same `popupId`. Its `props` take `open` too, and its `onPress` the message that opens the drawer.

### DrawerPopup

Popup container that displays the drawer content, with the layers around it. It is `undefined` while the drawer is closed, so chain its children with `?.children`.

| Option            | Type                                     | Default          | Description                                                                                                              |
| ----------------- | ---------------------------------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `variant`         | `"default" \| "straight" \| "inset"`     | `"default"`      | Controls the drawer style. `straight` removes rounded corners, `inset` adds spacing around the drawer on desktop screens |
| `showCloseButton` | `boolean`                                | `false`          | When true, displays a close button in the top-right corner                                                               |
| `showBar`         | `boolean`                                | `false`          | When true, displays a drag bar indicator                                                                                 |
| `position`        | `"right" \| "left" \| "top" \| "bottom"` | the drawer's own | The edge the popup sits on. Only for a right-to-left page, or a `swipeDirection` of your own                             |

**Example:**

::Snippet{name="drawer#inset"}

### DrawerHeader

Container for the drawer title and description.

| Option           | Type      | Default | Description                                                                  |
| ---------------- | --------- | ------- | ---------------------------------------------------------------------------- |
| `allowSelection` | `boolean` | `false` | When true, dragging the mouse selects the text instead of swiping the drawer |

### DrawerFooter

Footer section for action buttons.

| Option           | Type                  | Default     | Description                                                                                |
| ---------------- | --------------------- | ----------- | ------------------------------------------------------------------------------------------ |
| `variant`        | `"default" \| "bare"` | `"default"` | Controls the footer styling. `default` includes border and background, `bare` removes them |
| `allowSelection` | `boolean`             | `true`      | When true, dragging the mouse selects the text instead of swiping the drawer               |

### DrawerTitle

Title component, which names the drawer. It is an `<h2>`: pass another heading as `element`. A drawer without one needs a name of its own: `DrawerPopup(h, drawer)?.attr("aria-label", "Actions")`.

### DrawerDescription

Description component, a `<p>`.

### DrawerPanel

Content container. When `scrollable` is true (default), wraps its content in a `ScrollArea`. The content goes in the `children` option.

| Option           | Type                 | Default | Description                                                                             |
| ---------------- | -------------------- | ------- | --------------------------------------------------------------------------------------- |
| `children`       | an array of children | `[]`    | The content                                                                             |
| `scrollable`     | `boolean`            | `true`  | When true, wraps content in a `ScrollArea`. Set to false for non-scrollable content     |
| `scrollFade`     | `boolean`            | `true`  | When true, shows a fade effect at scroll edges (only applies when `scrollable` is true) |
| `allowSelection` | `boolean`            | `true`  | When true, dragging the mouse selects the text instead of swiping the drawer            |
| `element`        | an `h.div`           | `h.div` | The element to draw it on                                                               |
| `key`            | `string`             | -       | Tells the panels apart when one view has more than one, as with nested drawers          |

While the content overflows, the panel takes the first focus of the drawer. To give it to a control instead, wrap the control's element in `drawer.initialFocus`.

### DrawerMenu

Container for drawer menu items, a `<nav>` unless you pass another `element`. Use with `DrawerMenuItem`, `DrawerMenuSeparator`, `DrawerMenuGroup`, `DrawerMenuGroupLabel`, `DrawerMenuCheckboxItem`, `DrawerMenuRadioGroup`, `DrawerMenuRadioItem`, and `DrawerMenuTrigger` to build menus that look like the Menu component.

### DrawerMenuItem

Styled menu item that matches `MenuItem` appearance. It does not close the drawer: pass `DrawerClose` as its `element` when close-on-click is needed.

| Option     | Type                         | Default     | Description                                                              |
| ---------- | ---------------------------- | ----------- | ------------------------------------------------------------------------ |
| `variant`  | `"default" \| "destructive"` | `"default"` | When `destructive`, uses destructive text color                          |
| `disabled` | `boolean`                    | `false`     | When true, disables the item. For a button: a link has no disabled state |
| `element`  | an `h.button` or `h.a`       | `h.button`  | The element to draw it on: `DrawerClose`, or a link                      |

**Example:**

::Snippet{name="drawer#menu"}

### DrawerMenuSeparator

Horizontal separator between menu items or groups. Takes an `element`.

### DrawerMenuGroup

Container for grouping related menu items. Use with `DrawerMenuGroupLabel` for labeled sections. Takes an `element`.

### DrawerMenuGroupLabel

Label for a `DrawerMenuGroup` section. Renders muted, smaller text above a group of items. In nested drawers, use as a section title at the top of the menu (no back button needed: swipe to go back). Takes an `element`.

### DrawerMenuTrigger

Trigger that opens a nested drawer. Styled like a menu item with a trailing chevron. Use for menu items that open nested drawers (e.g. "Add to Playlist" opens a drawer with playlist options). Call the nested `Drawer` in the menu, around the trigger and its popup.

**Example:**

::Snippet{name="drawer#menu-trigger"}

### DrawerMenuCheckboxItem

Checkbox menu item for independent toggles. For selection groups, use `DrawerMenuRadioGroup` with `DrawerMenuRadioItem`.

| Option     | Type                    | Default     | Description                                                                    |
| ---------- | ----------------------- | ----------- | ------------------------------------------------------------------------------ |
| `props`    | `CheckboxProps`         | -           | The props of the kit's checkbox, such as `checked` and `disabled`              |
| `onToggle` | `({ checked }) => Msg`  | -           | The message a click sends. `checked` is the value the user asked for           |
| `variant`  | `"default" \| "switch"` | `"default"` | `switch` draws a toggle-style switch at the end instead of a tick at the start |
| `children` | an array of children    | `[]`        | The label                                                                      |
| `element`  | an `h.button`           | `h.button`  | The element to draw it on                                                      |
| `key`      | `string`                | -           | Tells the items apart when one view has more than one                          |

**Example:**

::Snippet{name="drawer#menu-checkbox"}

### DrawerMenuRadioGroup

Container for radio menu items. Draw it in the `view` of the kit's `RadioGroup`, which holds the options and the picked one, and fill it with `DrawerMenuRadioItem` for mutually exclusive options (e.g. "Sort by" with Artist, Album, Title).

**Example:**

::Snippet{name="drawer#menu-radio"}

### DrawerMenuRadioItem

Radio menu item. Must be used inside `DrawerMenuRadioGroup`.

| Option     | Type                 | Default    | Description                                                                                  |
| ---------- | -------------------- | ---------- | -------------------------------------------------------------------------------------------- |
| `value`    | `string`             | -          | The `value` of one of the `items` of the `RadioGroup`. To disable the item, disable it there |
| `children` | an array of children | `[]`       | The label                                                                                    |
| `element`  | an `h.button`        | `h.button` | The element to draw it on                                                                    |

### DrawerClose

Button that closes the drawer, without a look of its own. Pass it to a button or to a `DrawerMenuItem` as its `element`.

### DrawerPortal

The layer that holds the open drawer, above the page. `DrawerPopup` draws it, with the backdrop and the viewport: you only need these three for a drawer with other layers.

### DrawerBackdrop

Backdrop/overlay component. It is `undefined` in a nested drawer.

### DrawerViewport

Viewport component for positioning. Takes the `position` and the `variant` of the popup, and places nothing without a `position`. Typically not used directly: `DrawerPopup` renders it internally.

### DrawerBar

Drag handle indicator shown when `showBar` is true on `DrawerPopup`. Typically not used directly.

### DrawerContent

A box in the popup where dragging the mouse selects text instead of swiping the drawer. `allowSelection` makes one of the header, the footer or the panel.

### DrawerSwipeArea

A strip along the drawer's edge of the screen that a swipe opens the drawer from. Draw it in the `view`, beside the trigger and outside the popup.

| Option           | Type                                     | Default          | Description                                                                 |
| ---------------- | ---------------------------------------- | ---------------- | --------------------------------------------------------------------------- |
| `position`       | `"right" \| "left" \| "top" \| "bottom"` | the drawer's own | The edge the strip is on                                                    |
| `swipeDirection` | `"up" \| "down" \| "left" \| "right"`    | derived          | The direction that opens the drawer, away from the drawer's edge unless set |
| `disabled`       | `boolean`                                | `false`          | When true, a swipe on the strip opens nothing                               |

## Examples

### Inset variant

::ComponentPreview{name="p-drawer-4"}

### Straight variant

::ComponentPreview{name="p-drawer-5"}

### Scrollable content

::ComponentPreview{name="p-drawer-6"}

### Software keyboard

Bottom drawers automatically handle software-keyboard focus and spacing for inputs, textareas, and contenteditable fields: `drawerDefaults` turns it on. Drawers without a focused input keep their normal layout. With snap points, the drawer moves up as needed while the keyboard is open and returns to the selected snap point when it closes.

Put scrolling fields in `DrawerPanel`. For a persistent input or action row, place it after the panel, outside its scroll area. Give `DrawerPopup` a height with its `class` when the layout needs a fixed one; keyboard handling does not set the drawer height.

::ComponentPreview{name="p-drawer-15"}

::Snippet{name="drawer#chat"}

### Nested drawers

::ComponentPreview{name="p-drawer-7"}

### Snap points

::ComponentPreview{name="p-drawer-9"}

### Mobile menu

::ComponentPreview{name="p-drawer-11"}

### Responsive dialog

Use `Drawer` on small screens and `Dialog` on larger ones to show the same content in a modal on desktop and a bottom sheet on mobile. The width of the screen is a field of the Model, which `HtmlSubscription.onMediaQuery` keeps up to date.

::ComponentPreview{name="p-drawer-12"}

### Responsive menu

Pair `Drawer` with `Menu` so actions appear in a dropdown on desktop and a swipe-up sheet on mobile. Use `DrawerMenuTrigger` for items that open nested drawers on mobile. Nested drawers use `DrawerMenuGroupLabel` as section titles; swipe to go back.

::ComponentPreview{name="p-drawer-13"}
