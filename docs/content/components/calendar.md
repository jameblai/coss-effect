---
title: Calendar
description: A calendar for picking a date or a range of dates.
kit: Calendar
---

::ComponentPreview{name="p-calendar-1"}

## Installation

::Installation{name="calendar"}

## Usage

::Snippet{name="calendar#import"}

::Snippet{name="calendar#usage"}

The picked date and the month to show are fields of your Model. The calendar asks to change them, and your `update` decides:

::Snippet{name="calendar#update"}

The calendar doesn't read the clock: you tell it which day is today. That is the day where the reader is, so a server can't know it. Ask for it with a `Command`, which your `init` runs once the component is on the page:

::Snippet{name="calendar#today"}

::Snippet{name="calendar#init"}

## API Reference

`Calendar` and `RangeCalendar` come from the kit, and own the dates, the keyboard and the focus. `CalendarRoot` comes from `#ui/calendar` and draws the whole of either.

### Calendar

The kit's component for one date. It draws nothing itself: its `view` returns the `CalendarRoot`. `Picked` carries the pressed `date` and `RequestedMonth` the first day of the `month` to show. Pressing the selected day picks it again: to clear it instead, compare the two in your `update`.

A date is any `DateTime`, of which the calendar takes the day. The ones it sends are midnight in UTC: format them with `timeZone: "UTC"`.

| Prop             | Type                   | Default                 | Description                                                                        |
| ---------------- | ---------------------- | ----------------------- | ---------------------------------------------------------------------------------- |
| `value`          | a `DateTime` or `null` | -                       | The selected date                                                                  |
| `month`          | `DateTime`             | -                       | Any day of the first month to show                                                 |
| `today`          | `DateTime`             | -                       | The day marked with a dot                                                          |
| `months`         | `number`               | `1`                     | How many months to show side by side, below each other on a small screen           |
| `min`, `max`     | `DateTime`             | -                       | The first and the last day that can be picked, where the buttons and the keys stop |
| `unavailable`    | an array of `DateTime` | `[]`                    | Days that can't be picked. The arrow keys still stop on them                       |
| `locale`         | `string`               | the browser's           | The language of the months, the weekdays and the days                              |
| `firstDayOfWeek` | `0` (Sunday) to `6`    | the one of the `locale` | The day a week starts on                                                           |
| `disabled`       | `boolean`              | `false`                 | Disables every button                                                              |
| `readOnly`       | `boolean`              | `false`                 | Lets the reader move between days and months, and pick none                        |

Two calendars in one view each need a `key`.

### RangeCalendar

The kit's component for a first and a last date, called as `Calendar` is and with the same `CalendarRoot`. Its `value` is `{ start, end }` or `null`.

The first press starts a new range, which then follows the pointer and the focus. The second press ends it, before or after the first, and only then `Picked` carries `start` and `end`. Escape drops a range that is not finished. A range can span unavailable days: check it in your `update` when it must not.

### CalendarRoot

The calendar's box, with the buttons, the captions and the days of each month in it.

| Option                  | Type                                                             | Default   | Description                                                                                     |
| ----------------------- | ---------------------------------------------------------------- | --------- | ----------------------------------------------------------------------------------------------- |
| `captionLayout`         | `"label" \| "dropdown" \| "dropdown-months" \| "dropdown-years"` | `"label"` | Caption layout - use `"dropdown"` for month/year dropdowns                                      |
| `startMonth`            | `DateTime`                                                       | -         | First month of the dropdowns, which need it                                                     |
| `endMonth`              | `DateTime`                                                       | -         | Last month of the dropdowns, which need it                                                      |
| `onMonthChange`         | `(payload) => Msg`                                               | -         | The message a dropdown sends, with the `month` to show. The dropdowns need it                   |
| `locale`                | `string`                                                         | -         | The language of the dropdowns: the `locale` of the `Calendar`                                   |
| `caption`               | `(month) => children`                                            | -         | Draws a month's caption, in place of its title or the dropdowns                                 |
| `day`                   | `(date) => children`                                             | -         | Draws what a day shows, in place of its number                                                  |
| `showOutsideDays`       | `boolean`                                                        | `true`    | Show days from adjacent months                                                                  |
| `fixedWeeks`            | `boolean`                                                        | `true`    | Keep the calendar at six rows between months                                                    |
| `showWeekNumber`        | `boolean`                                                        | `false`   | Shows the number of each week before its days                                                   |
| `firstWeekContainsDate` | `1 \| 4`                                                         | `1`       | The day of January that is always in week 1. ISO weeks are `4`, with weeks that start on Monday |
| `weekNumber`            | `(week) => children`                                             | -         | Draws a week's number                                                                           |
| `labels`                | `object`                                                         | English   | What a screen reader says for the buttons, the dropdowns and the week numbers                   |
| `classNames`            | `object`                                                         | -         | Classes added to the calendar's parts, such as `day_button`, `nav` or `month_caption`           |
| `class`                 | `string`                                                         | -         | Classes added to the calendar's box                                                             |

The dropdowns go from `startMonth` to `endMonth`. The buttons and the keys stop at the `min` and `max` of the `Calendar`: give it the same dates. The days beyond them stay in view, disabled: `classNames: { day_button: "data-disabled:hidden" }` leaves them out, as the example below does.

### Customizing Cell Size

The calendar uses CSS custom properties for cell sizing. By default, the cell size is `--spacing(10)` on mobile and `--spacing(9)` on larger screens:

```css
[--cell-size:--spacing(10)] sm:[--cell-size:--spacing(9)]
```

You can customize the cell size by passing a custom `class`:

::Snippet{name="calendar#cell-size"}

Or use responsive values:

::Snippet{name="calendar#cell-size-responsive"}

## Examples

### Single Date Selection

::ComponentPreview{name="p-calendar-2"}

### Date Range Selection

::ComponentPreview{name="p-calendar-3"}

### Dropdown Navigation

Use `captionLayout: "dropdown"` with `startMonth`, `endMonth` and `onMonthChange` to enable month/year dropdown navigation:

::ComponentPreview{name="p-calendar-4"}

### Select Dropdown for Month/Year

Calendar with a `Select` for month and year navigation, drawn with the `caption` option:

::ComponentPreview{name="p-calendar-5"}

### Combobox Dropdown for Month/Year

Calendar with a searchable `Combobox` for month and year navigation:

::ComponentPreview{name="p-calendar-6"}
