---
title: Alert
description: A callout for displaying important information.
---

::ComponentPreview{name="p-alert-1" class="**:data-[slot=preview]:w-full"}

## Installation

::Installation{name="alert"}

## Usage

::Snippet{name="alert#import"}

::Snippet{name="alert#usage"}

## API Reference

This is a custom component: it isn't built on one of the kit, and keeps no state. Each part takes `h` and returns its element, to chain attributes and children on. Each takes a `class`.

### Alert

Root container for the alert, with `role="alert"`. Its icon and its parts have to be its own children, with no element around them.

| Option    | Type                                                       | Default     | Description                                 |
| --------- | ---------------------------------------------------------- | ----------- | ------------------------------------------- |
| `variant` | `"default" \| "error" \| "info" \| "success" \| "warning"` | `"default"` | Controls the alert styling and color scheme |

### AlertTitle

Title text for the alert. Renders as a styled `div`.

### AlertDescription

Description text for the alert. Renders as a styled `div` with muted foreground color.

### AlertAction

Container for action buttons. Automatically positions to the right on larger screens.

## Examples

### With Icon

::ComponentPreview{name="p-alert-2" class="**:data-[slot=preview]:w-full"}

### With Icon and Action Buttons

::ComponentPreview{name="p-alert-3" class="**:data-[slot=preview]:w-full"}

### Info Alert

::ComponentPreview{name="p-alert-4" class="**:data-[slot=preview]:w-full"}

### Success Alert

::ComponentPreview{name="p-alert-5" class="**:data-[slot=preview]:w-full"}

### Warning Alert

::ComponentPreview{name="p-alert-6" class="**:data-[slot=preview]:w-full"}

### Error Alert

::ComponentPreview{name="p-alert-7" class="**:data-[slot=preview]:w-full"}
