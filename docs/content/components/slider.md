---
title: Slider
description: An input where the user selects a value from within a given range.
kit: Slider
---

::ComponentPreview{name="p-slider-1" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

## Installation

::Installation{name="slider"}

## Usage

::Snippet{name="slider#import"}

::Snippet{name="slider#usage"}

The value is a field of your Model. The slider asks for each value on the way, and your `update` stores it:

::Snippet{name="slider#update"}

## API Reference

### Slider

Draws the kit's slider whole: the track, the filled part of it, and a thumb for each value.

| Option         | Type                                    | Default | Description                                                                                             |
| -------------- | --------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------- |
| `props`        | `SliderProps`                           | -       | The value and the range, below. Required                                                                |
| `onEmit`       | `{ Moved, Committed }`                  | -       | The messages it sends. `Moved` reports each value on the way, and `Committed` the one the user stops at |
| `getAriaLabel` | `(index: number) => string`             | -       | Accessible name for each thumb                                                                          |
| `children`     | an array, or a function of the `slider` | `[]`    | What goes above the track, such as a label and a `SliderValue`                                          |
| `input`        | `(index: number) => h.input`            | -       | The range input in each thumb, to give it a form name or a field's `field.control(h.input)`             |
| `element`      | an `h.div`                              | `h.div` | The element to draw it on, such as a field's `field.group(h.div)`                                       |
| `key`          | `string`                                | -       | Tells two sliders of one view apart                                                                     |
| `class`        | `string`                                | -       | Classes for the whole slider                                                                            |

The `props` are the kit's:

| Prop                     | Type                         | Default        | Description                                                             |
| ------------------------ | ---------------------------- | -------------- | ----------------------------------------------------------------------- |
| `value`                  | `number` or an array of them | -              | The value, or one for each thumb. Required                              |
| `min`                    | `number`                     | `0`            | Minimum value of the slider                                             |
| `max`                    | `number`                     | `100`          | Maximum value of the slider                                             |
| `step`                   | `number`                     | `1`            | How far apart two values are                                            |
| `largeStep`              | `number`                     | `10`           | What Page Up, Page Down, and Shift with an arrow key move by            |
| `minStepsBetweenValues`  | `number`                     | `0`            | How many steps apart two thumbs stay                                    |
| `orientation`            | `"horizontal" \| "vertical"` | `"horizontal"` | The way it runs                                                         |
| `thumbCollisionBehavior` | `"push" \| "swap" \| "none"` | `"push"`       | What a thumb dragged into another does: push it along, pass it, or stop |
| `disabled`               | `boolean`                    | `false`        | Dims the slider and stops it                                            |

The events carry a number when `value` is one, and an array when it is an array. Check which it is, as the examples do.

Note: The thumbs are aligned to the edge of the track rather than centered on its ends, so they never overhang it.

### SliderValue

Displays the current value, or the values of a range with a dash between them. It takes the `slider` that the `children` function is given. For another text, chain `.children` on it. Takes a `class`.

## Examples

For accessible labelling and validation, prefer using the `Field` component with an associated `FieldLabel`. See the related example: [Slider field](/docs/components/field#slider-field).

Use `getAriaLabel` when there is no associated label. Name each range endpoint separately:

::Snippet{name="slider#range"}

A `FieldLabel` names the thumb without this option, when the thumb's input is the field's: `input: () => field.control(h.input)`. Setting `aria-label` on the root alone does not name its thumbs.

### With Label and Value

::ComponentPreview{name="p-slider-2" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### Disabled

::ComponentPreview{name="p-slider-3" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### With Reference Labels

::ComponentPreview{name="p-slider-4" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### With Ticks

::ComponentPreview{name="p-slider-5" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### Range Slider

::ComponentPreview{name="p-slider-7" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### Vertical

::ComponentPreview{name="p-slider-17"}

### Form Integration

::ComponentPreview{name="p-slider-23" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}
