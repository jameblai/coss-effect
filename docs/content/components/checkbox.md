---
title: Checkbox
description: A control allowing the user to toggle between checked and not checked.
kit: Checkbox
---

::ComponentPreview{name="p-checkbox-1"}

## Installation

::Installation{name="checkbox"}

## Usage

::Snippet{name="checkbox#import"}

::Snippet{name="checkbox#usage"}

Whether it is checked is a field of your Model. The checkbox asks for the other value, and your `update` stores it:

::Snippet{name="checkbox#update"}

## API Reference

### Checkbox

A styled checkbox with a built-in indicator: a checkmark, or a dash while it is `indeterminate`. Put a `Label` around it to name it.

| Option     | Type                   | Default    | Description                                                                                                                                           |
| ---------- | ---------------------- | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `props`    | `CheckboxProps`        | `{}`       | The props of the kit's checkbox: `checked`, `indeterminate`, `disabled`, `readOnly`, `required`, `name`, `value`, `uncheckedValue`, `parent` and `id` |
| `onToggle` | `({ checked }) => Msg` | -          | The message a click sends, with the value it asks for                                                                                                 |
| `element`  | an `h.button`          | `h.button` | The button to draw it on, such as a field's `field.control(h.button)`                                                                                 |
| `key`      | `string`               | -          | Tells two checkboxes of one view apart                                                                                                                |
| `class`    | `string`               | -          | Classes that win over the checkbox's own                                                                                                              |

It takes no attributes once drawn. Chain them on its `element` instead, such as the name of a checkbox without a label:

::Snippet{name="checkbox#name"}

While `indeterminate`, a click asks for the opposite of `checked`. Clear `indeterminate` when you store it.

## Examples

For accessible labelling and validation, prefer wrapping a checkbox in a `Field`. See the related example: [Checkbox field](/docs/components/field#checkbox-field).

### Disabled

::ComponentPreview{name="p-checkbox-2"}

### With Description

::ComponentPreview{name="p-checkbox-3"}

### Card Style

::ComponentPreview{name="p-checkbox-4"}

### Form Integration

Field provides accessible labelling and validation primitives for form controls. Use it with `Form` to submit values.

::ComponentPreview{name="p-checkbox-5"}
