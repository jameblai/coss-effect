---
title: Separator
description: A separator element accessible to screen readers.
kit: Separator
---

::ComponentPreview{name="p-separator-1"}

## Installation

::Installation{name="separator"}

## Usage

::Snippet{name="separator#import"}

::Snippet{name="separator#usage"}

## API Reference

### Separator

The kit's separator with a look. Renders as a horizontal line by default, in the border color. It returns its element, to chain attributes on.

| Option    | Type             | Default                         | Description                                                   |
| --------- | ---------------- | ------------------------------- | ------------------------------------------------------------- |
| `props`   | `SeparatorProps` | `{ orientation: "horizontal" }` | The `orientation` of the line, `"horizontal"` or `"vertical"` |
| `element` | an `h.div`       | `h.div`                         | The element to draw it on                                     |
| `class`   | `string`         | -                               | Classes that win over the separator's own                     |

In a flex row, a vertical separator takes the height of the row:

::Snippet{name="separator#vertical"}
