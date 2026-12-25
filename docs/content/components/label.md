---
title: Label
description: Renders an accessible label associated with controls.
---

::ComponentPreview{name="p-input-6" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

## Installation

::Installation{name="label"}

## Usage

::Snippet{name="label#import"}

::Snippet{name="label#usage"}

## API Reference

The kit has no component for a label: this one draws a native `<label>`.

### Label

A label for a control: around it, or pointing at its `id` with `for`. It returns the `<label>`, so chain `for` and its children on it.

| Option    | Type        | Default   | Description                           |
| --------- | ----------- | --------- | ------------------------------------- |
| `element` | any element | `h.label` | The element to draw it on             |
| `class`   | `string`    | -         | Classes that win over the label's own |

On another element, such as an `h.span`, it is a text in the look of a label, and names nothing.

## Examples

For accessible labelling and validation, prefer using the `FieldLabel` component. See some [related examples](/docs/components/field).

### With Checkbox

::ComponentPreview{name="p-checkbox-1"}
