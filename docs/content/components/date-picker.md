---
title: Date Picker
description: A date picker component built with Calendar and Popover.
---

::ComponentPreview{name="p-date-picker-1" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

## About

The Date Picker is built using a composition of the [Calendar](/docs/components/calendar) and the [Popover](/docs/components/popover).

For a date that is typed as well, the kit has a `DatePicker`: an input with a calendar, which you draw with `CalendarRoot` too.

## Installation

The Date Picker is a composition pattern, not a standalone component. Install the [Calendar](/docs/components/calendar), the [Popover](/docs/components/popover) and the [Button](/docs/components/button):

::Installation{name="calendar popover button"}

## Usage

::Snippet{name="date-picker#import"}

::Snippet{name="date-picker#usage"}

Whether the popover is open, the picked date and the month to show are fields of your Model, and your `update` answers both components:

::Snippet{name="date-picker#update"}

The `today` of the calendar is yours to give: see [Calendar](/docs/components/calendar#usage). The dates the calendar sends are midnight in UTC, so format them in UTC:

::Snippet{name="date-picker#format"}

## Examples

### Date Range Picker

::ComponentPreview{name="p-date-picker-2" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### With Dropdown Navigation

Use dropdowns in the `caption` of the calendar for date of birth or historical date selection:

::ComponentPreview{name="p-date-picker-3" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### With Presets

::ComponentPreview{name="p-date-picker-4" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### With Input

::ComponentPreview{name="p-date-picker-5" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### Close on Select

Set `open` to `false` when a date is picked:

::ComponentPreview{name="p-date-picker-6" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}
