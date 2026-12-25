---
title: Sheet
description: A flyout that opens from the side of the screen, based on the dialog component.
kit: Dialog
---

::ComponentPreview{name="p-sheet-1"}

## Installation

::Installation{name="sheet"}

## Usage

::Snippet{name="sheet#import"}

::Snippet{name="sheet#usage"}

Whether the sheet is open is a field of your Model. The sheet asks to open and to close, and your `update` decides:

::Snippet{name="sheet#update"}

## API Reference

A sheet is the kit's `Dialog`, drawn at the side of the screen. The other parts come from `#ui/sheet`: each takes `h`, most take the `sheet` your `view` is given, and all but `SheetPanel` return an element to chain attributes and children on. All but `SheetPortal` take a `class`.

### Dialog

The kit's component. It draws nothing itself: `view` returns one element, with the trigger and the popup in it. `props` takes `open`, and options such as `modal`, `keepMounted` and `disablePointerDismissal`.

### SheetTrigger

Trigger button that opens the sheet. It has no look of its own: pass it to a button, `Button(h, { element: SheetTrigger(h, sheet) })`. With several, give each an `id` through its own `element`: `RequestedOpen` reports it as the `triggerId`.

A trigger in another part of the page is the kit's `DialogTrigger`. Give the sheet an `id` in its `props`, and the trigger the same `popupId`. Its `props` take `open` too, and its `onPress` the message that opens the sheet.

### SheetPopup

Popup container that displays the sheet content, with the layers around it. It is `undefined` while the sheet is closed, so chain its children with `?.children`. Also exported as `SheetContent`.

| Option            | Type                                     | Default     | Description                                                                        |
| ----------------- | ---------------------------------------- | ----------- | ---------------------------------------------------------------------------------- |
| `side`            | `"right" \| "left" \| "top" \| "bottom"` | `"right"`   | Controls which side of the screen the sheet opens from                             |
| `variant`         | `"default" \| "inset"`                   | `"default"` | Controls the sheet style. `inset` adds spacing around the sheet on desktop screens |
| `showCloseButton` | `boolean`                                | `true`      | When true, displays a close button in the top-right corner                         |

To change the close button, turn it off and draw a `SheetClose` in the popup.

**Example:**

::Snippet{name="sheet#sides"}

### SheetHeader

Container for the sheet title and description. Takes an `element` to draw it on another tag.

### SheetFooter

Footer section for action buttons. Takes an `element` to draw it on another tag.

| Option    | Type                  | Default     | Description                                                                                |
| --------- | --------------------- | ----------- | ------------------------------------------------------------------------------------------ |
| `variant` | `"default" \| "bare"` | `"default"` | Controls the footer styling. `default` includes border and background, `bare` removes them |

### SheetTitle

Title component, which names the sheet. It is an `<h2>`: pass another heading as `element`.

### SheetDescription

Description component, a `<p>`.

### SheetPanel

Scrollable content container. Wraps its content in a `ScrollArea`, so the content goes in the `children` option.

| Option       | Type                    | Default | Description                                             |
| ------------ | ----------------------- | ------- | ------------------------------------------------------- |
| `children`   | an array of children    | `[]`    | The content                                             |
| `scrollFade` | `boolean`               | `true`  | When true, shows a fade effect at scroll edges          |
| `element`    | an element with content | `h.div` | The element to draw it on                               |
| `key`        | `string`                | -       | Tells the panels apart when one sheet has more than one |

**Example:**

::Snippet{name="sheet#panel"}

While the content overflows, the panel takes the first focus of the sheet. To give it to a control instead, wrap the control's element in `sheet.initialFocus`.

### SheetClose

Button that closes the sheet, without a look of its own. Pass it to a button as its `element`.

### SheetPortal

The layer that holds the open sheet, above the page. `SheetPopup` draws it, with the backdrop and the viewport: you only need these three for a sheet with other layers.

### SheetBackdrop

Backdrop/overlay component. Also exported as `SheetOverlay`. It is `undefined` in a nested sheet.

### SheetViewport

Viewport component for positioning. Takes the `side` and the `variant` of the popup, and places nothing without a `side`.

## Examples

### Sheet with Inset

::ComponentPreview{name="p-sheet-2"}

### Side sheets

::ComponentPreview{name="p-sheet-3"}
