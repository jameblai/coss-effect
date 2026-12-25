---
title: Kbd
description: A component for displaying keyboard keys and shortcuts.
---

::ComponentPreview{name="p-kbd-1"}

## Installation

::Installation{name="kbd"}

## Usage

::Snippet{name="kbd#import"}

Single key:

::Snippet{name="kbd#single-key"}

Multiple keys (key combination):

::Snippet{name="kbd#key-combination"}

## API Reference

### Kbd

Displays a single keyboard key. It returns a `<kbd>`, so chain the key's label with `.children`.

| Option  | Type     | Default |
| ------- | -------- | ------- |
| `class` | `string` |         |

### KbdGroup

Groups multiple keyboard keys for key combinations. It returns a `<kbd>` too.

| Option  | Type     | Default |
| ------- | -------- | ------- |
| `class` | `string` |         |

## Examples

### Input Group

::ComponentPreview{name="p-input-group-11" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}
