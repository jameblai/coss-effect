---
title: Badge
description: A badge or a component that looks like a badge.
---

::ComponentPreview{name="p-badge-1"}

## Installation

::Installation{name="badge"}

## Usage

::Snippet{name="badge#import"}

::Snippet{name="badge#usage"}

## Link

You can use the `element` option to draw a badge on another tag. Here's an example of a link that looks like a badge.

::Snippet{name="badge#link"}

## API Reference

This is a custom component: it isn't built on one of the kit, and keeps no state. It returns the badge's element, so chain its content with `.children` and any attribute with `.attr`.

### Badge

A badge component with variant and size options.

| Option    | Type                                                                                                    | Default     | Description                                                    |
| --------- | ------------------------------------------------------------------------------------------------------- | ----------- | -------------------------------------------------------------- |
| `variant` | `"default" \| "destructive" \| "error" \| "info" \| "outline" \| "secondary" \| "success" \| "warning"` | `"default"` | Controls the badge styling and color scheme                    |
| `size`    | `"default" \| "sm" \| "lg"`                                                                             | `"default"` | Controls the badge size                                        |
| `element` | any element                                                                                             | `h.span`    | The element to draw it on, for example a link or an `h.button` |
| `class`   | `string`                                                                                                | -           | Classes that win over the badge's own                          |

`badgeVariants` returns the badge's classes as a string, to give the look to an element you draw yourself. It takes `variant`, `size` and `class`.

## Examples

### Outline

::ComponentPreview{name="p-badge-2"}

### Secondary

::ComponentPreview{name="p-badge-3"}

### Destructive

::ComponentPreview{name="p-badge-4"}

### Info

::ComponentPreview{name="p-badge-5"}

### Success

::ComponentPreview{name="p-badge-6"}

### Warning

::ComponentPreview{name="p-badge-7"}

### Error

::ComponentPreview{name="p-badge-8"}

### Small

::ComponentPreview{name="p-badge-9"}

### Large

::ComponentPreview{name="p-badge-10"}

### With Icon

::ComponentPreview{name="p-badge-11"}

### With Link

::ComponentPreview{name="p-badge-12"}

### With Count

::ComponentPreview{name="p-badge-13"}
