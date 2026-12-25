---
title: Switch
description: A control that indicates whether a setting is on or off.
kit: Switch
---

::ComponentPreview{name="p-switch-1"}

## Installation

::Installation{name="switch"}

## Usage

::Snippet{name="switch#import"}

::Snippet{name="switch#usage"}

Whether it is on is a field of your Model. The switch asks for the other value, and your `update` stores it:

::Snippet{name="switch#update"}

## API Reference

### Switch

A styled switch with a built-in thumb. Its size is controlled via the `--thumb-size` CSS variable. Put a `Label` around it to name it, or chain an `aria-label` on it.

| Option     | Type                   | Default    | Description                                                                                                                           |
| ---------- | ---------------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `props`    | `SwitchProps`          | -          | The props of the kit's switch: `checked`, which is required, `disabled`, `readOnly`, `required`, `name`, `value` and `uncheckedValue` |
| `onToggle` | `({ checked }) => Msg` | -          | The message a click sends, with the value it asks for                                                                                 |
| `element`  | an `h.button`          | `h.button` | The button to draw it on, such as a field's `field.control(h.button)`                                                                 |
| `class`    | `string`               | -          | Classes that win over the switch's own                                                                                                |

## Examples

For accessible labelling and validation, prefer wrapping a switch in a `Field`. See the related example: [Switch field](/docs/components/field#switch-field).

### Disabled

::ComponentPreview{name="p-switch-2"}

### With Description

::ComponentPreview{name="p-switch-3"}

### Customizing Size

The switch size is controlled by the `--thumb-size` CSS variable. By default, the switch uses responsive sizing with `[--thumb-size:--spacing(5)] sm:[--thumb-size:--spacing(4)]` classes, making it slightly larger on mobile devices (like other interactive elements).

You can customize the size by overriding these CSS variable classes in the `class` option. The `--thumb-size` value can be expressed using:

- The spacing scale: `--spacing(3)`, `--spacing(4)`, `--spacing(5)`, etc.
- Fixed units: `1rem`, `16px`, etc.

::ComponentPreview{name="p-switch-6"}

### Card Style

::ComponentPreview{name="p-switch-4"}

### Form Integration

::ComponentPreview{name="p-switch-5"}
