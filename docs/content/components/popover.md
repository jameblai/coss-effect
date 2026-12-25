---
title: Popover
description: An accessible popup anchored to a button.
kit: Popover
---

::ComponentPreview{name="p-popover-1"}

## Installation

::Installation{name="popover"}

## Usage

::Snippet{name="popover#import"}

::Snippet{name="popover#usage"}

Whether the popover is open is a field of your Model. The popover asks to open and to close, and your `update` decides:

::Snippet{name="popover#update"}

## API Reference

`Popover` comes from the kit. The other parts come from `#ui/popover`: each takes `h` and the `popover` your `view` is given, and returns an element to chain attributes and children on. All take a `class`.

### Popover

The kit's component. It draws nothing itself: `view` returns one element, with the trigger and the popup in it. Spread `popoverDefaults` into its `props`, beside `open`, for the placement of this design:

| Option        | Type                                                   | Default    | Description                                                 |
| ------------- | ------------------------------------------------------ | ---------- | ----------------------------------------------------------- |
| `side`        | `"top" \| "bottom" \| "left" \| "right"`, among others | `"bottom"` | Side of the trigger to position the popup                   |
| `align`       | `"start" \| "center" \| "end"`                         | `"center"` | Alignment relative to the trigger                           |
| `sideOffset`  | `number`                                               | `4`        | Distance from the trigger in pixels, from `popoverDefaults` |
| `alignOffset` | `number`                                               | `0`        | Offset along the alignment axis                             |

### PopoverTrigger

Trigger button that opens the popover. It has no look of its own: pass it to a button, `Button(h, { element: PopoverTrigger(h, popover) })`.

| Option        | Type      | Default | Description                                                                                       |
| ------------- | --------- | ------- | ------------------------------------------------------------------------------------------------- |
| `openOnHover` | `boolean` | `false` | When true, the popover also opens when the mouse rests on the trigger                             |
| `delay`       | `number`  | `300`   | How long the mouse rests on the trigger before the popover opens, in milliseconds                 |
| `closeDelay`  | `number`  | `0`     | How long a popover opened by hover stays after the pointer has left, in milliseconds              |
| `disabled`    | `boolean` | `false` | When true, the trigger takes no press and no hover. Pass `disabled` to the `Button` around it too |

A trigger in another part of the page is the kit's `PopoverTrigger`. Give the popover an `id` in its `props`, and the trigger the same `popupId` and whether the popover is `open`. The trigger's own `id` is the popover's `triggerId`, which places the popup beside it.

### PopoverPopup

Popup container that displays the popover content, with the layers around it. It is `undefined` while the popover is closed, so chain its children with `?.children`. Also exported as `PopoverContent`.

| Option         | Type      | Default | Description                                                                         |
| -------------- | --------- | ------- | ----------------------------------------------------------------------------------- |
| `tooltipStyle` | `boolean` | `false` | When true, applies tooltip-like styling (smaller padding, text, corners and shadow) |

A popover without a `PopoverTitle` needs an `aria-label`. It goes on the `element` option, `h.div.attr("aria-label", "Profile")`: what you chain reaches the content inside the box.

### PopoverTitle

Title text, which names the popover. It is an `<h2>`: pass another heading as `element`.

### PopoverDescription

Description text for the popover, a `<p>`.

### PopoverClose

Close button for the popover, without a look of its own. Pass it to a button as its `element`.

## Examples

### With Close Button

::ComponentPreview{name="p-popover-2"}

### Tooltip Style

Use the `tooltipStyle` option to make a popover look like a tooltip. This is recommended when you have an info icon button whose only purpose is to show additional information. A [tooltip](/docs/components/tooltip) never opens on a touch, and by default screen readers don't read it: a popover opens on a press too, and is announced.

::ComponentPreview{name="p-input-group-7" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### Animated Popovers

You can create animated popovers that smoothly transition between different triggers. This pattern allows multiple triggers to share a single popover popup, with automatic animations for position, size, and content changes.

To share a popover between triggers:

1. Call one `Popover` around all the triggers
2. Give each `PopoverTrigger` an `id`, through its `element`
3. Store the `triggerId` of `RequestedOpen`, and pass it back in the `props`
4. Draw one popup, and choose its content by `popover.triggerId`

::ComponentPreview{name="p-popover-3"}
