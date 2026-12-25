---
title: Progress
description: Displays the status of a task that takes a long time.
kit: Progress
---

::ComponentPreview{name="p-progress-1" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

## Installation

::Installation{name="progress"}

## Usage

::Snippet{name="progress#import"}

::Snippet{name="progress#usage"}

Note: If you give `ProgressRoot` children, you must also include `ProgressTrack` and `ProgressIndicator` among them. Without them, the bar will not display. When it has no children, a default track and indicator are drawn for you.

## API Reference

`Progress` comes from the kit. The other parts come from `#ui/progress`: each takes `h` and the `progress` your `view` is given, and returns an element to chain attributes and children on. Each takes a `class`.

### Progress

The kit's component. It draws nothing itself: `view` returns the `ProgressRoot`. Its `props`:

| Prop        | Type             | Default        | Description                                                                    |
| ----------- | ---------------- | -------------- | ------------------------------------------------------------------------------ |
| `value`     | `number \| null` | -              | How far the task is, a field of your Model. `null` when nobody knows. Required |
| `min`       | `number`         | `0`            | The value of a task that hasn't started                                        |
| `max`       | `number`         | `100`          | The value of a finished task                                                   |
| `valueText` | `string`         | the percentage | The value in words, which `ProgressValue` shows and a screen reader reads      |

### ProgressRoot

Root component. When it has no children, automatically draws a track and indicator. Without a `ProgressLabel`, name it with an `aria-label`.

### ProgressTrack

Track container for the progress indicator.

### ProgressIndicator

Visual indicator showing the current progress. Goes in the `ProgressTrack`.

### ProgressLabel

Label text for the progress bar, which also names it.

### ProgressValue

Displays the current value as a percentage, or the `valueText`.

## Examples

### With Label and Value

::ComponentPreview{name="p-progress-2" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### With Formatted Value

::ComponentPreview{name="p-progress-3" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}
