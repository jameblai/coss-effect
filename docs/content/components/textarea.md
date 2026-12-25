---
title: Textarea
description: A native textarea element.
---

::ComponentPreview{name="p-textarea-1" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

## Installation

::Installation{name="textarea"}

## Usage

::Snippet{name="textarea#import"}

::Snippet{name="textarea#usage"}

On its own the textarea keeps what is typed. To have the value in your Model, or to start with a text, pass it in `props` and store what `onUpdate` reports:

::Snippet{name="textarea#value"}

::Snippet{name="textarea#update"}

## Field Integration

The kit has no component for a textarea: this one draws a native `<textarea>`. It joins a `Field` as an input does, with `field.control(h.textarea)` as its `element`:

::Snippet{name="textarea#field"}

## API Reference

### Textarea

A styled native textarea with custom size options. It grows with its content, and returns the `<textarea>`: chain `placeholder`, `maxlength` and the other native attributes on it.

| Option     | Type                        | Default      | Description                                                                               |
| ---------- | --------------------------- | ------------ | ----------------------------------------------------------------------------------------- |
| `size`     | `"sm" \| "default" \| "lg"` | `"default"`  | Controls the textarea padding and its smallest height                                     |
| `unstyled` | `boolean`                   | `false`      | When true, removes the frame (border, background, shadow and focus ring)                  |
| `props`    | `InputProps`                | -            | The `value` from your Model, and `disabled`. Without it, the textarea keeps what is typed |
| `onUpdate` | `({ value }) => Msg`        | -            | The message an edit sends. It needs `props`                                               |
| `element`  | an `h.textarea`             | `h.textarea` | The textarea to draw it on, such as a field's `field.control(h.textarea)`                 |
| `class`    | `string`                    | -            | Classes for the frame around the `<textarea>`                                             |

To disable a textarea without `props`, chain `.disabled(true)`. For one with a fixed number of lines, turn the growing off and set the native `rows`:

::Snippet{name="textarea#rows"}

## Examples

### Small Size

::ComponentPreview{name="p-textarea-2" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### Large Size

::ComponentPreview{name="p-textarea-3" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### Disabled

::ComponentPreview{name="p-textarea-4" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### With Label

::ComponentPreview{name="p-textarea-5" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### Form Integration

::ComponentPreview{name="p-textarea-6" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}
