---
title: Number Field
description: A numeric input element with increment and decrement buttons, and a scrub area.
kit: NumberField
---

::ComponentPreview{name="p-number-field-1" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

## Installation

::Installation{name="number-field"}

## Usage

::Snippet{name="number-field#import"}

::Snippet{name="number-field#usage"}

The value is a field of your Model, a number or `null` while the input is empty. The number field asks for each new value, and your `update` stores it:

::Snippet{name="number-field#update"}

## API Reference

`NumberField` comes from the kit. The other parts come from `#ui/number-field`: each takes `h`, the `numberField` your `view` is given and its options, and returns an element to chain attributes and children on. Each takes a `class`.

### NumberField

The kit's component. It draws nothing itself: `view` returns the `NumberFieldRoot`, or one element around it. Its `props`:

| Prop        | Type              | Default | Description                                                                     |
| ----------- | ----------------- | ------- | ------------------------------------------------------------------------------- |
| `value`     | `number \| null`  | -       | The number, or `null` for an empty input. Required                              |
| `min`       | `number`          | -       | The lowest value. Steps and typed values are kept within the range              |
| `max`       | `number`          | -       | The highest value                                                               |
| `step`      | `number \| "any"` | `1`     | What a button or an arrow key adds or takes away                                |
| `largeStep` | `number`          | `10`    | The step while Shift is held                                                    |
| `smallStep` | `number`          | `0.1`   | The step while Alt is held                                                      |
| `format`    | an object         | -       | How to write the number, with the options of `Intl.NumberFormat`                |
| `locale`    | `string`          | -       | The language to write and read it in. Set it when the page is drawn on a server |

Others are `disabled`, `readOnly`, `required`, `name`, `form`, `snapOnStep`, `allowOutOfRange` and `allowWheelScrub`.

`Updated` reports each value on the way, and `Committed` the one the user leaves: when the input loses focus, after each key that steps, and when a button or a drag is released.

### NumberFieldRoot

Root element, a column around the scrub area and the group.

| Option  | Type                        | Default     | Description                                                                                                                        |
| ------- | --------------------------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `size`  | `"sm" \| "default" \| "lg"` | `"default"` | Controls the size of the parts inside                                                                                              |
| `group` | `boolean`                   | `false`     | Draws the root and its group as one element, for an input without buttons, such as one in a `Group`. Pass `class: "gap-0"` with it |

### NumberFieldGroup

Container for the input and buttons.

### NumberFieldInput

Input element for the number value. Name it with an `aria-label`, or with a label that points at its `id`.

| Option    | Type         | Default   | Description                                                                                  |
| --------- | ------------ | --------- | -------------------------------------------------------------------------------------------- |
| `element` | an `h.input` | `h.input` | The input to draw it on: one with an `id` for a label, or a field's `field.control(h.input)` |

### NumberFieldIncrement

Button to increment the value, with a plus icon. Its name is "Increase" unless you chain an `aria-label`.

| Option     | Type      | Default | Description                       |
| ---------- | --------- | ------- | --------------------------------- |
| `disabled` | `boolean` | `false` | Makes this one button unavailable |

### NumberFieldDecrement

Button to decrement the value, with a minus icon. Its name is "Decrease" unless you chain an `aria-label`. Takes the same `disabled`.

### NumberFieldScrubArea

Draggable area for scrubbing the value, which holds the input's label. While it is dragged, a `CursorGrowIcon`, a two-headed arrow, stands in for the pointer.

| Option             | Type                         | Default        | Description                                                                           |
| ------------------ | ---------------------------- | -------------- | ------------------------------------------------------------------------------------- |
| `label`            | `string`                     | -              | Label text displayed in the scrub area. Required                                      |
| `for`              | `string`                     | -              | The `id` of the `NumberFieldInput`, or the `id` in the `props` of its field. Required |
| `direction`        | `"horizontal" \| "vertical"` | `"horizontal"` | The way to drag                                                                       |
| `pixelSensitivity` | `number`                     | `2`            | How many pixels the pointer moves before the value changes                            |

## Examples

For accessible labelling and validation, prefer using the `Field` component to wrap number fields. See the related example: [Number field](/docs/components/field#number-field).

### Small Size

::ComponentPreview{name="p-number-field-2" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### Large Size

::ComponentPreview{name="p-number-field-3" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### Disabled

::ComponentPreview{name="p-number-field-4" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### With External Label

::ComponentPreview{name="p-number-field-5" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### With Scrub

::ComponentPreview{name="p-number-field-6" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### With Range

::ComponentPreview{name="p-number-field-7" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### With Formatted Value

::ComponentPreview{name="p-number-field-8" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### With Step

::ComponentPreview{name="p-number-field-9" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### Form Integration

::ComponentPreview{name="p-number-field-10" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}
