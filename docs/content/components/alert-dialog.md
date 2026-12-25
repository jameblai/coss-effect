---
title: Alert Dialog
description: A dialog that requires user response to proceed.
kit: AlertDialog
---

::ComponentPreview{name="p-alert-dialog-1"}

## Installation

::Installation{name="alert-dialog"}

## Usage

::Snippet{name="alert-dialog#import"}

::Snippet{name="alert-dialog#usage"}

Whether the alert dialog is open is a field of your Model. The alert dialog asks to open and to close, and your `update` decides:

::Snippet{name="alert-dialog#update"}

## API Reference

`AlertDialog` comes from the kit. The other parts come from `#ui/alert-dialog`: each takes `h`, most take the `alertDialog` your `view` is given, and each returns an element to chain attributes and children on. All but `AlertDialogPortal` take a `class`.

### AlertDialog

The kit's component. It draws nothing itself: `view` returns one element, with the trigger and the popup in it. `props` takes `open`, and options such as `keepMounted`. It is always modal, and a press outside the popup doesn't close it: it asks to close on an answer or Escape.

### AlertDialogTrigger

Trigger button that opens the alert dialog. It has no look of its own: pass it to a button, `Button(h, { element: AlertDialogTrigger(h, alertDialog) })`. With several, give each an `id` through its own `element`: `RequestedOpen` reports it as the `triggerId`.

A trigger in another part of the page is the kit's `DialogTrigger`. Give the alert dialog an `id` in its `props`, and the trigger the same `popupId`. Its `props` take `open` too, and its `onPress` the message that opens the alert dialog.

### AlertDialogPopup

Popup container that displays the alert dialog content, with the layers around it. It is `undefined` while the alert dialog is closed, so chain its children with `?.children`. Also exported as `AlertDialogContent`.

| Option                | Type      | Default | Description                                                     |
| --------------------- | --------- | ------- | --------------------------------------------------------------- |
| `bottomStickOnMobile` | `boolean` | `true`  | When true, sticks to the bottom of the screen on mobile devices |

It has no close button in its corner: give it an answer that closes it. The first control in it takes the focus as it opens. To give it to another, wrap that control's element in `alertDialog.initialFocus`.

### AlertDialogHeader

Container for the alert dialog title and description.

### AlertDialogFooter

Footer section for action buttons.

Unlike [Dialog](/docs/components/dialog), alert dialog has no `AlertDialogPanel`. Put title and description in `AlertDialogHeader`, actions in `AlertDialogFooter`, and use a plain element with a `class` if you need extra body content between them.

| Option    | Type                  | Default     | Description                                                                                |
| --------- | --------------------- | ----------- | ------------------------------------------------------------------------------------------ |
| `variant` | `"default" \| "bare"` | `"default"` | Controls the footer styling. `default` includes border and background, `bare` removes them |

**Example:**

::Snippet{name="alert-dialog#footer"}

### AlertDialogTitle

Title component, which names the alert dialog. It is an `<h2>`: pass another heading as `element`.

### AlertDialogDescription

Description component, a `<p>`.

### AlertDialogClose

Button that closes the alert dialog, without a look of its own. Pass it to a button as its `element`. An answer that does more than close is a button with an `onPress` of its own, whose message your `update` answers by closing the alert dialog too.

### AlertDialogPortal

The layer that holds the open alert dialog, above the page. `AlertDialogPopup` draws it, with the backdrop and the viewport: you only need these three for an alert dialog with other layers.

### AlertDialogBackdrop

Backdrop/overlay component. Also exported as `AlertDialogOverlay`. It is `undefined` in a nested alert dialog.

### AlertDialogViewport

Viewport component for positioning.

## Examples

### Alert Dialog with Bare Footer

::ComponentPreview{name="p-alert-dialog-2"}

### Close Confirmation

::ComponentPreview{name="p-dialog-4"}
