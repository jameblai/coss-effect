---
title: Input Group
description: A flexible component for grouping inputs with addons, buttons, and other elements.
---

::ComponentPreview{name="p-input-group-1" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

## Installation

::Installation{name="input-group"}

## Usage

::Snippet{name="input-group#import"}

::Snippet{name="input-group#usage"}

## API Reference

Each part takes `h` and returns an element to chain attributes and children on. Each takes a `class`, whose classes win over the part's own.

### InputGroup

The main component that wraps inputs and addons. The input and the addons have to be its own children, with no element around them.

The frame shows the focus and the errors of every input inside it, also of one in a popup. Draw a popup that holds an input outside the group.

### InputGroupAddon

A container for addons like icons, text, buttons, and other elements. Can be positioned at the start or end (inline), or top or bottom (block) of the input. A press on its text or icon focuses the input.

| Option  | Type                                                             | Default          | Description                                                                                                                                                                                    |
| ------- | ---------------------------------------------------------------- | ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `align` | `"inline-start" \| "inline-end" \| "block-start" \| "block-end"` | `"inline-start"` | The position of the addon relative to the input. Use `inline-start` or `inline-end` beside an input, and `block-start` or `block-end` above or below a textarea, or for a label above an input |

:::Alert
For proper focus navigation, the `InputGroupAddon` component should be placed after the input in the DOM order.
:::

At the start or the end of the line, a button has to be the addon's own child to sit close to the edge. For a button that opens a popup, call the kit's component around the addon and return the addon from its `view`, with the trigger and the popup both in it, as in [With Tooltip](#with-tooltip).

### InputGroupText

A text container component for displaying text content within an `InputGroupAddon`, a `<span>`. Automatically styles text with muted foreground color and handles icon sizing.

### InputGroupInput

A specialized input component for use within `InputGroup`. It's an `Input` without a frame of its own, as the `InputGroup` draws it.

It returns the `<input>`, so chain `type`, `placeholder` and the other native attributes on it. The `class` goes to the element around the input: to change the input itself, select it, as in `class: "*:[input]:ps-0!"`.

| Option     | Type                                  | Default     | Description                                                                            |
| ---------- | ------------------------------------- | ----------- | -------------------------------------------------------------------------------------- |
| `size`     | `"sm" \| "default" \| "lg" \| number` | `"default"` | Controls the input size. A number is the native `size` attribute                       |
| `props`    | `InputProps`                          | -           | The `value` from your Model, and `disabled`. Without it, the input keeps what is typed |
| `onUpdate` | `({ value }) => Msg`                  | -           | The message an edit sends. It needs `props`                                            |
| `element`  | an `h.input`                          | `h.input`   | The input to draw it on, such as a field's `field.control(h.input)`                    |

To disable an input without `props`, chain `.disabled(true)`.

### InputGroupTextarea

A specialized textarea component for use within `InputGroup`. It's a `Textarea` without a frame of its own, as the `InputGroup` draws it, and it grows with its content.

It returns the `<textarea>`, and takes the options of `InputGroupInput`, with an `h.textarea` as its `element`.

## Examples

### With End Icon

::ComponentPreview{name="p-input-group-2" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### With Start Text

::ComponentPreview{name="p-input-group-3" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### With End Text

::ComponentPreview{name="p-input-group-4" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### With Start and End Text

::ComponentPreview{name="p-input-group-5" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### With Tooltip

::ComponentPreview{name="p-input-group-7" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### With Icon Button

::ComponentPreview{name="p-input-group-8" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### With Button

::ComponentPreview{name="p-input-group-9" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### With Badge

::ComponentPreview{name="p-input-group-10" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### With Keyboard Shortcut

::ComponentPreview{name="p-input-group-11" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### With Inner Label

::ComponentPreview{name="p-input-group-12" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### Small Size

::ComponentPreview{name="p-input-group-13" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### Large Size

::ComponentPreview{name="p-input-group-14" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### Disabled

::ComponentPreview{name="p-input-group-15" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### Loading

::ComponentPreview{name="p-input-group-16" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### With Number Field

::ComponentPreview{name="p-input-group-6" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### With Textarea

::ComponentPreview{name="p-input-group-17" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-80"}
