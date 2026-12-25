---
title: Preview Card
description: A popup that appears when a link is hovered, showing a preview for sighted users.
kit: PreviewCard
---

::ComponentPreview{name="p-preview-card-1"}

## Installation

::Installation{name="preview-card"}

## Usage

::Snippet{name="preview-card#import"}

::Snippet{name="preview-card#usage"}

Whether the card is open is a field of your Model. The card asks to open and to close, and your `update` decides:

::Snippet{name="preview-card#update"}

## API Reference

`PreviewCard` comes from the kit. The other parts come from `#ui/preview-card`: each takes `h` and the `previewCard` your `view` is given, and returns an element to chain attributes and children on. Both take a `class`.

### PreviewCard

The kit's component. It draws nothing itself: `view` returns one element, with the trigger and the popup in it. Where the card shows is in its `props`, beside `open`. Spread `previewCardDefaults` into them for the distance of this design:

| Option       | Type                                                   | Default    | Description                                                     |
| ------------ | ------------------------------------------------------ | ---------- | --------------------------------------------------------------- |
| `side`       | `"top" \| "bottom" \| "left" \| "right"`, among others | `"bottom"` | Side of the trigger to position the card                        |
| `align`      | `"start" \| "center" \| "end"`                         | `"center"` | Alignment relative to the trigger                               |
| `sideOffset` | `number`                                               | `4`        | Distance from the trigger in pixels, from `previewCardDefaults` |

### PreviewCardTrigger

The link that shows the card when the mouse or the keyboard focus rests on it. A touch opens nothing. It is an `<a>` without a look of its own: pass one with its `href` as `element`. To make it look like a button, pass the trigger to one, `Button(h, { element: PreviewCardTrigger(h, previewCard) })`. With several links, give each an `id`, store the `triggerId` of `RequestedOpen` and pass it back in the `props`. Also exported as `HoverCardTrigger`.

| Option       | Type     | Default | Description                                                                              |
| ------------ | -------- | ------- | ---------------------------------------------------------------------------------------- |
| `delay`      | `number` | `600`   | How long the mouse or the focus rests on the link before the card opens, in milliseconds |
| `closeDelay` | `number` | `300`   | How long the card stays after the pointer has left it and the link, in milliseconds      |

### PreviewCardPopup

Popup container that displays the preview content, with the layers around it. It is `undefined` while the card is closed, so chain its children with `?.children`. Also exported as `HoverCardContent`.

Screen readers aren't told of the card, and the focus never moves into it: show nothing in it that the page behind the link doesn't have too.
