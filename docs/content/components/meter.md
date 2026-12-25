---
title: Meter
description: A graphical display of a numeric value within a range.
kit: Meter
---

::ComponentPreview{name="p-meter-1" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

## Installation

::Installation{name="meter"}

## Usage

::Snippet{name="meter#import"}

::Snippet{name="meter#usage"}

## API Reference

`Meter` comes from the kit. The other parts come from `#ui/meter`: each takes `h` and the `meter` your `view` is given, and returns an element to chain attributes and children on. Each takes a `class`.

### Meter

The kit's component. It draws nothing itself: `view` returns the `MeterRoot`. For a task that moves toward done, use [Progress](/docs/components/progress). Its `props`:

| Prop        | Type     | Default        | Description                                                            |
| ----------- | -------- | -------------- | ---------------------------------------------------------------------- |
| `value`     | `number` | -              | The measurement, a field of your Model. Required                       |
| `min`       | `number` | `0`            | The start of the range                                                 |
| `max`       | `number` | `100`          | The end of the range                                                   |
| `valueText` | `string` | the percentage | The value in words, which `MeterValue` shows and a screen reader reads |

### MeterRoot

Root component with flex column layout. When it has no children, automatically draws a track and indicator. Without a `MeterLabel`, name it with an `aria-label`.

### MeterTrack

Track container for the meter indicator. When `MeterRoot` has children, it has to be one of them, with the `MeterIndicator` in it.

### MeterIndicator

Visual indicator showing the current value.

### MeterLabel

Label text for the meter, which also names it.

### MeterValue

Displays the current value as a percentage, or the `valueText`.

## Examples

### Without Label and Value

::ComponentPreview{name="p-meter-2" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### With Formatted Value

::ComponentPreview{name="p-meter-3" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### With Range

::ComponentPreview{name="p-meter-4" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}
