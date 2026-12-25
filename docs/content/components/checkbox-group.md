---
title: Checkbox Group
description: Provides shared state to a series of checkboxes.
kit: CheckboxGroup
---

::ComponentPreview{name="p-checkbox-group-1"}

## Installation

::Installation{name="checkbox-group"}

## Usage

::Snippet{name="checkbox-group#import"}

::Snippet{name="checkbox-group#usage"}

The values of the checked boxes are one field of your Model. The group reports the new list, and your `update` stores it:

::Snippet{name="checkbox-group#update"}

## API Reference

`CheckboxGroup` comes from the kit, `CheckboxGroupRoot` from `#ui/checkbox-group` and [Checkbox](/docs/components/checkbox) from `#ui/checkbox`.

### CheckboxGroup

The kit's component. It draws nothing itself: `view` returns one element, with the checkboxes in it.

| Prop        | Type       | Description                                                        |
| ----------- | ---------- | ------------------------------------------------------------------ |
| `value`     | `string[]` | The values of the checked boxes. Required                          |
| `allValues` | `string[]` | The values of every checkbox, in order. A parent checkbox needs it |
| `disabled`  | `boolean`  | Disables every checkbox in the group                               |
| `name`      | `string`   | The form name each checked box submits its value under             |

Each `Checkbox` in it takes a `key` and a `props.value`. It needs neither `checked` nor `onToggle`: the group checks it and reports the change. One with `parent: true` checks all the others. The next press clears them, and the one after brings back the last mix.

### CheckboxGroupRoot

Root element, a flex column around the checkboxes. It takes `h` and the `checkboxGroup` your `view` is given, and a `class`. Give it a name with `aria-label`, or with `aria-labelledby` and the `id` of a text.

## Examples

For accessible group labelling and validation, prefer wrapping checkbox groups in a `Field` with a `FieldLegend`. See the related example: [Checkbox group field](/docs/components/field#checkbox-group-field).

### With Disabled Item

::ComponentPreview{name="p-checkbox-group-2"}

### Parent Checkbox

::ComponentPreview{name="p-checkbox-group-3"}

### Nested Parent Checkbox

::ComponentPreview{name="p-checkbox-group-4"}

### Form Integration

::ComponentPreview{name="p-checkbox-group-5"}
