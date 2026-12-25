---
title: Radio Group
description: A set of checkable buttons where no more than one of the buttons can be checked at a time.
kit: RadioGroup
---

::ComponentPreview{name="p-radio-group-1"}

## Installation

::Installation{name="radio-group"}

## Usage

::Snippet{name="radio-group#import"}

::Snippet{name="radio-group#frameworks"}

::Snippet{name="radio-group#usage"}

The picked value is a field of your Model. The group asks to change it, and your `update` stores what was picked:

::Snippet{name="radio-group#update"}

## API Reference

`RadioGroup` comes from the kit. The other parts come from `#ui/radio-group`: each takes `h` and the `radioGroup` your `view` is given, and returns an element to chain attributes and children on. Both take a `class`.

### RadioGroup

The kit's component. It draws nothing itself: `view` returns one element, with the radios in it.

| Prop       | Type                                | Description                                                                                                  |
| ---------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `value`    | `string \| null`                    | The value of the checked radio, `null` for none. Required                                                    |
| `items`    | `{ value, disabled?, readOnly? }[]` | An entry for each radio, in the order the arrow keys go. Required                                            |
| `disabled` | `boolean`                           | Disables every radio                                                                                         |
| `readOnly` | `boolean`                           | The radios take the focus, and the value stays                                                               |
| `required` | `boolean`                           | Marks the group as required for screen readers, and for the browser's own validation, which `Form` turns off |
| `invalid`  | `boolean`                           | Shows the group as invalid. In a `Field`, pass `field.invalid`                                               |
| `name`     | `string`                            | The form name the value is submitted under                                                                   |
| `form`     | `string`                            | The `id` of the form it is submitted with, when the group stands outside it                                  |

### RadioGroupRoot

Root element, a flex column around the radios. Give it a name with `aria-label`, or with `aria-labelledby` and the `id` of a text.

### Radio

Individual radio button, with a built-in indicator. Put a `Label` around it to name it. Also exported as `RadioGroupItem`.

| Option    | Type          | Default    | Description                                                          |
| --------- | ------------- | ---------- | -------------------------------------------------------------------- |
| `value`   | `string`      | -          | The `value` of its entry in `items`. Required                        |
| `element` | an `h.button` | `h.button` | The button to draw it on, such as a field's `field.member(h.button)` |

To disable one radio, set `disabled: true` on its entry in `items`.

## Examples

For accessible labelling and validation, prefer wrapping a radio group in a `Field` with a `FieldLegend`. See the related example: [Radio Group field](/docs/components/field#radio-group-field).

For tabs-style mutually exclusive choices, see the [Segmented Control](/docs/components/segmented-control) pattern.

### Disabled

::ComponentPreview{name="p-radio-group-2"}

### With Description

::ComponentPreview{name="p-radio-group-3"}

### Card Style

::ComponentPreview{name="p-radio-group-4"}

### Form Integration

::ComponentPreview{name="p-radio-group-5"}
