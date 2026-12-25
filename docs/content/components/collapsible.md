---
title: Collapsible
description: A collapsible panel controlled by a button trigger.
kit: Collapsible
---

::ComponentPreview{name="p-collapsible-1"}

## Installation

::Installation{name="collapsible"}

## Usage

::Snippet{name="collapsible#import"}

::Snippet{name="collapsible#usage"}

Whether the panel is open is a field of your Model. The collapsible asks for the other value, and your `update` stores it:

::Snippet{name="collapsible#update"}

## API Reference

`Collapsible` comes from the kit. The other parts come from `#ui/collapsible`: each takes `h` and the `collapsible` your `view` is given, and returns an element to chain attributes and children on. All take a `class`.

### Collapsible

The kit's component. It draws nothing itself: `view` returns one element, with the trigger and the panel in it.

| Prop               | Type               | Default | Description                                                                                                                |
| ------------------ | ------------------ | ------- | -------------------------------------------------------------------------------------------------------------------------- |
| `open`             | `boolean`          | -       | Whether the panel is open. Required                                                                                        |
| `disabled`         | `boolean`          | `false` | Disables the trigger                                                                                                       |
| `keepMounted`      | `boolean \| "css"` | `false` | Keeps the closed panel in the page, hidden. With `"css"`, your own classes hide it, below a breakpoint for example         |
| `hiddenUntilFound` | `boolean`          | `false` | Keeps the closed panel in the page, where the browser's find-in-page searches it and asks to open it when it finds a match |

Its events are `Toggled`, with the value to store as `open`, and `Settled`, once the panel has finished opening or closing.

### CollapsibleRoot

Root element around the trigger and the panel. In a container that styles its children, such as a [Card](/docs/components/card), leave it out and return the container from the `view`.

### CollapsibleTrigger

Trigger button that toggles the collapsible panel. It has no look of its own: give it a `class`, or pass it to a button, `Button(h, { element: CollapsibleTrigger(h, collapsible) })`.

### CollapsiblePanel

Collapsible content panel with animated height transitions. It is `undefined` once it has closed, unless it is kept in the page, so chain its children with `?.children`. Put padding on the children and not on the panel, so it can shrink to nothing. Also exported as `CollapsibleContent`.
