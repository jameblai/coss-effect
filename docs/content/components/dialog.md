---
title: Dialog
description: A popup that opens on top of the entire page.
kit: Dialog
---

::ComponentPreview{name="p-dialog-1"}

## Installation

::Installation{name="dialog"}

## Usage

::Snippet{name="dialog#import"}

::Snippet{name="dialog#usage"}

Whether the dialog is open is a field of your Model. The dialog asks to open and to close, and your `update` decides:

::Snippet{name="dialog#update"}

## API Reference

`Dialog` comes from the kit. The other parts come from `#ui/dialog`: each takes `h`, most take the `dialog` your `view` is given, and all but `DialogPanel` return an element to chain attributes and children on. All but `DialogPortal` take a `class`.

### Dialog

The kit's component. It draws nothing itself: `view` returns one element, with the trigger and the popup in it. `props` takes `open`, and options such as `modal`, `keepMounted` and `disablePointerDismissal`.

### DialogTrigger

Trigger button that opens the dialog. It has no look of its own: pass it to a button, `Button(h, { element: DialogTrigger(h, dialog) })`. With several, give each an `id` through its own `element`: `RequestedOpen` reports it as the `triggerId`.

A trigger in another part of the page is the kit's `DialogTrigger`. Give the dialog an `id` in its `props`, and the trigger the same `popupId`. Its `props` take `open` too, and its `onPress` the message that opens the dialog.

### DialogPopup

Popup container that displays the dialog content, with the layers around it. It is `undefined` while the dialog is closed, so chain its children with `?.children`. Also exported as `DialogContent`.

| Option                | Type      | Default | Description                                                     |
| --------------------- | --------- | ------- | --------------------------------------------------------------- |
| `showCloseButton`     | `boolean` | `true`  | When true, displays a close button in the top-right corner      |
| `bottomStickOnMobile` | `boolean` | `true`  | When true, sticks to the bottom of the screen on mobile devices |

To change the close button, turn it off and draw a `DialogClose` in the popup.

### DialogHeader

Container for the dialog title and description. Takes an `element` to draw it on another tag.

### DialogFooter

Footer section for action buttons. Takes an `element` to draw it on another tag.

| Option    | Type                  | Default     | Description                                                                                |
| --------- | --------------------- | ----------- | ------------------------------------------------------------------------------------------ |
| `variant` | `"default" \| "bare"` | `"default"` | Controls the footer styling. `default` includes border and background, `bare` removes them |

**Example:**

::Snippet{name="dialog#footer"}

### DialogTitle

Title component, which names the dialog. It is an `<h2>`: pass another heading as `element`.

### DialogDescription

Description component, a `<p>`.

### DialogPanel

Scrollable content container. Wraps its content in a `ScrollArea`, so the content goes in the `children` option.

| Option       | Type                    | Default | Description                                              |
| ------------ | ----------------------- | ------- | -------------------------------------------------------- |
| `children`   | an array of children    | `[]`    | The content                                              |
| `scrollFade` | `boolean`               | `true`  | When true, shows a fade effect at scroll edges           |
| `element`    | an element with content | `h.div` | The element to draw it on                                |
| `key`        | `string`                | -       | Tells the panels apart when one dialog has more than one |

**Example:**

::Snippet{name="dialog#panel"}

While the content overflows, the panel takes the first focus of the dialog. To give it to a control instead, wrap the control's element in `dialog.initialFocus`.

### DialogClose

Button that closes the dialog, without a look of its own. Pass it to a button as its `element`.

### DialogPortal

The layer that holds the open dialog, above the page. `DialogPopup` draws it, with the backdrop and the viewport: you only need these three for a dialog with other layers.

### DialogBackdrop

Backdrop/overlay component. Also exported as `DialogOverlay`. It is `undefined` in a nested dialog.

### DialogViewport

Viewport component for positioning.

## Examples

### Open from a Menu

::ComponentPreview{name="p-dialog-2"}

### Dialog with Bare Footer

::ComponentPreview{name="p-dialog-6"}

### Dialog with scroll inside

::ComponentPreview{name="p-dialog-5"}

### Nested Dialogs

::ComponentPreview{name="p-dialog-3"}

### Close Confirmation

::ComponentPreview{name="p-dialog-4"}
