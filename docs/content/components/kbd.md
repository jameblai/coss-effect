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

Neither part keeps state. Each takes `h` and returns a `<kbd>` to chain children on. Each takes a `class`.

### Kbd

Displays a single keyboard key. Chain the key's label with `.children`.

### KbdGroup

Groups multiple keyboard keys for key combinations.

## Examples

### Input Group

::ComponentPreview{name="p-input-group-11" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}
