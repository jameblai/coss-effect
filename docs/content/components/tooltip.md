---
title: Tooltip
description: A popup that appears when an element is hovered or focused, showing a hint for sighted users.
kit: Tooltip
---

::ComponentPreview{name="p-tooltip-1"}

## Installation

::Installation{name="tooltip"}

## Usage

::Snippet{name="tooltip#import"}

::Snippet{name="tooltip#usage"}

Whether the tooltip is open is a field of your Model. The tooltip asks to open and to close, and your `update` decides:

::Snippet{name="tooltip#update"}

## API Reference

`Tooltip` and `TooltipProvider` come from the kit. The other parts come from `#ui/tooltip`: each takes `h` and the `tooltip` your `view` is given, and returns an element to chain attributes and children on. Both take a `class`.

### Tooltip

The kit's component. It draws nothing itself: `view` returns one element, with the trigger and the popup in it. Where the tooltip shows and when are in its `props`, beside `open`. Spread `tooltipDefaults` into them for the distance of this design:

| Option       | Type                                                   | Default    | Description                                                                               |
| ------------ | ------------------------------------------------------ | ---------- | ----------------------------------------------------------------------------------------- |
| `side`       | `"top" \| "bottom" \| "left" \| "right"`, among others | `"top"`    | Side of the trigger to position the tooltip                                               |
| `align`      | `"start" \| "center" \| "end"`                         | `"center"` | Alignment relative to the trigger                                                         |
| `sideOffset` | `number`                                               | `4`        | Distance from the trigger in pixels, from `tooltipDefaults`                               |
| `delay`      | `number`                                               | `600`      | How long the pointer rests on the trigger before the tooltip opens, in milliseconds       |
| `closeDelay` | `number`                                               | `0`        | How long the tooltip stays after the pointer has left it and the trigger, in milliseconds |

### TooltipTrigger

Trigger element that shows the tooltip on hover/focus. It is a `<button>` without a look of its own: pass it to a button, `Button(h, { element: TooltipTrigger(h, tooltip) })`. For a link, pass an `h.a` with its `href` as `element`.

By default, screen readers don't read the tooltip, so a trigger that shows only an icon still needs an `aria-label`. For a hint that adds to the label, set `describesTrigger: true` in the tooltip's `props`: it becomes the trigger's description.

### TooltipPopup

Popup container that displays the tooltip content. It is there while the tooltip is closed too, hidden. Attributes for the bubble itself go on the `element` option, `h.div` with an `id` for example: what you chain reaches the content inside it. Also exported as `TooltipContent`.

### TooltipProvider

The kit's component for grouping tooltips. It draws what its `view` returns, with the tooltips anywhere in it:

::Snippet{name="tooltip#provider"}

| Option    | Type     | Default | Description                                                                              |
| --------- | -------- | ------- | ---------------------------------------------------------------------------------------- |
| `timeout` | `number` | `400`   | How long after the last tooltip closed the next one still opens at once, in milliseconds |

## Examples

### Grouped Tooltips

To group multiple tooltips so they appear instantly after the first one is opened, wrap them in `TooltipProvider`. The grouping logic ensures that once a tooltip becomes visible, the adjacent tooltips will be shown instantly. One shows at a time, so one field of the Model holds which.

::ComponentPreview{name="p-tooltip-2"}

### Animated Tooltips

You can create animated tooltips that smoothly transition between different triggers. This pattern allows multiple triggers to share a single tooltip popup, which slides to the next trigger and takes the size of its content.

To share a tooltip between triggers:

1. Call one `Tooltip` around all the triggers
2. Give each `TooltipTrigger` an `id`, through its `element`
3. Store the `triggerId` of `RequestedOpen`, and pass it back in the `props`
4. Draw one `TooltipPopup`, and choose its content by `tooltip.triggerId`

::ComponentPreview{name="p-tooltip-3"}
