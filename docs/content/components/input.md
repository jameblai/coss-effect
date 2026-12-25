---
title: Input
description: A native input element.
kit: Input
---

::ComponentPreview{name="p-input-1" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

## Installation

::Installation{name="input"}

## Usage

::Snippet{name="input#import"}

::Snippet{name="input#usage"}

On its own the input keeps what is typed. To have the value in your Model, pass it in `props` and store what `onUpdate` reports:

::Snippet{name="input#value"}

::Snippet{name="input#update"}

## API Reference

### Input

A styled text input with custom size options. It returns the `<input>`, so chain `type`, `placeholder` and the other native attributes on it.

| Option     | Type                                  | Default     | Description                                                                                      |
| ---------- | ------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------ |
| `size`     | `"sm" \| "default" \| "lg" \| number` | `"default"` | Controls the input height. A number is the native `size` attribute, and keeps the default height |
| `unstyled` | `boolean`                             | `false`     | When true, removes the frame (border, background, shadow and focus ring)                         |
| `props`    | `InputProps`                          | -           | The `value` from your Model, and `disabled`. Without it, the input keeps what is typed           |
| `onUpdate` | `({ value }) => Msg`                  | -           | The message an edit sends. It needs `props`                                                      |
| `element`  | an `h.input`                          | `h.input`   | The input to draw it on, such as a field's `field.control(h.input)`                              |
| `class`    | `string`                              | -           | Classes for the frame around the `<input>`                                                       |

To change the input itself, select it from the frame, as in `class: "*:[input]:ps-0!"`. To disable an input without `props`, chain `.disabled(true)`.

## Examples

For accessible labelling and validation, prefer wrapping an input in a `Field`. See some [related examples](/docs/components/field).

### Small Size

::ComponentPreview{name="p-input-2" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### Large Size

::ComponentPreview{name="p-input-3" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### Disabled

::ComponentPreview{name="p-input-4" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### File

::ComponentPreview{name="p-input-5" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### With Label

::ComponentPreview{name="p-input-6" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### With Button

::ComponentPreview{name="p-input-7" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### Form Integration

::ComponentPreview{name="p-form-1" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}
