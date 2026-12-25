---
title: Toggle
description: A two-state button that can be toggled on or off.
kit: Toggle
---

::ComponentPreview{name="p-toggle-1"}

## Installation

::Installation{name="toggle"}

## Usage

::Snippet{name="toggle#import"}

::Snippet{name="toggle#usage"}

Whether it is on is a field of your Model. The toggle asks for the other value, and your `update` stores it:

::Snippet{name="toggle#update"}

## API Reference

`Toggle` is the kit's toggle with a look. It returns the button's element, so chain the label with `.children` and any attribute with `.attr`. A toggle that shows only an icon needs an `aria-label`, the same whether it is on or off.

### Toggle

A button that is on or off, with variant and size options.

| Option     | Type                        | Default     | Description                                                                 |
| ---------- | --------------------------- | ----------- | --------------------------------------------------------------------------- |
| `variant`  | `"default" \| "outline"`    | `"default"` | Controls the toggle styling                                                 |
| `size`     | `"default" \| "sm" \| "lg"` | `"default"` | Controls the toggle size                                                    |
| `props`    | `ToggleProps`               | -           | The props of the kit's toggle: `pressed`, which is required, and `disabled` |
| `onToggle` | `({ pressed }) => Msg`      | -           | The message a click sends, with the value it asks for                       |
| `element`  | an `h.button`               | `h.button`  | The button to draw it on, such as a `TooltipTrigger`                        |
| `class`    | `string`                    | -           | Classes that win over the toggle's own                                      |

`toggleVariants` returns the toggle's classes as a string, for a part of the kit that sets `data-pressed`. It takes `variant`, `size` and `class`.

## Examples

### Outline

::ComponentPreview{name="p-toggle-2"}

### With Icon

::ComponentPreview{name="p-toggle-3"}

### Small Size

::ComponentPreview{name="p-toggle-4"}

### Large Size

::ComponentPreview{name="p-toggle-5"}

### Disabled

::ComponentPreview{name="p-toggle-6"}

### Icon Group

::ComponentPreview{name="p-toggle-7"}
