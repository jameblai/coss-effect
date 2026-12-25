---
title: Select
description: A common form component for choosing a predefined value in a dropdown menu.
kit: Select
---

::ComponentPreview{name="p-select-1" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

## Installation

::Installation{name="select"}

## Usage

::Snippet{name="select#import"}

::Snippet{name="select#items"}

::Snippet{name="select#usage"}

Whether the popup is open and what is selected are fields of your Model. The select asks to change them, and your `update` decides:

::Snippet{name="select#update"}

## API Reference

`Select` comes from the kit. The other parts come from `#ui/select`: each takes `h` and its options, and all but `SelectButton` take the `select` your `view` is given between the two. Each returns an element to chain attributes and children on, and takes a `class`.

### Select

The kit's component. It draws nothing itself: `view` returns one element, with the trigger and the popup in it. Spread `selectDefaults` into its `props` for the placement of this design.

| Prop                   | Type                                  | Description                                                                                            |
| ---------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `items`                | an array of `{ label, value }`        | Every option, in the order you draw them. One can also be `disabled`                                   |
| `open`                 | `boolean`                             | Whether the popup is open                                                                              |
| `value`                | `string`, an array of them, or `null` | What is selected                                                                                       |
| `placeholder`          | `string`                              | The text of the trigger while nothing is selected                                                      |
| `multiple`             | `boolean`                             | Whether to allow multiple selection. The value is then an array, and the popup stays open after a pick |
| `alignItemWithTrigger` | `boolean`                             | Aligns the selected item with the trigger, which the popup covers. True when left out                  |
| `sideOffset`           | `number`                              | Distance from the trigger in pixels, when the popup stands next to it. `4` in `selectDefaults`         |

Others are `side`, `align`, which is `"start"` in `selectDefaults`, `name`, `required`, `readOnly` and `disabled`.

Its events are `RequestedOpen`, `RequestedClose`, `Picked` and `Settled`. `Picked` has the whole new selection as its `value`: an array when `multiple` is on.

### SelectTrigger

Trigger button that opens the select dropdown, with its chevrons. Name it with a `SelectLabel` or an `aria-label`.

| Option    | Type                        | Default     | Description                                                     |
| --------- | --------------------------- | ----------- | --------------------------------------------------------------- |
| `size`    | `"sm" \| "default" \| "lg"` | `"default"` | Controls the size of the trigger                                |
| `element` | an `h.button`               | `h.button`  | The element to draw it on. In a field, `field.member(h.button)` |

### SelectValue

Displays the label of the selected item, or the `placeholder` of the select. With several, they have commas between them. To draw the value yourself, chain children on it.

### SelectPopup

Popup container for select options. Draw it whether the select is open or not. Also exported as `SelectContent`.

What you chain, and the `class`, go on the list of options: an attribute of the box around it goes on its `element`, an `h.div`.

### SelectItem

Individual select option, with a tick while it is selected. What you chain goes on the label inside it: an attribute of the option itself goes on its `element`.

| Option    | Type       | Default | Description                                                |
| --------- | ---------- | ------- | ---------------------------------------------------------- |
| `value`   | `string`   | -       | The `value` of its entry in the select's `items`. Required |
| `element` | an `h.div` | `h.div` | The element to draw it on                                  |

### SelectGroup

Groups related select items.

| Option  | Type     | Description                                |
| ------- | -------- | ------------------------------------------ |
| `group` | `string` | A name of its own in this select. Required |

### SelectLabel

Label for the select, above its trigger, which it names. Clicking it focuses the select trigger without opening the popup.

### SelectGroupLabel

Label for a select group. A `class` replaces its own classes.

| Option  | Type     | Description                                         |
| ------- | -------- | --------------------------------------------------- |
| `group` | `string` | The `group` of the `SelectGroup` it is in. Required |

### SelectSeparator

Visual separator between items.

### SelectButton

A standalone button styled like a `SelectTrigger`, with the same chevrons. Pass it the trigger of another popup as its `element`, such as a `ComboboxTrigger` or a `MenuTrigger`, to give it a select-like appearance.

| Option    | Type                        | Default     | Description                     |
| --------- | --------------------------- | ----------- | ------------------------------- |
| `size`    | `"sm" \| "default" \| "lg"` | `"default"` | Controls the size of the button |
| `element` | an `h.button`               | `h.button`  | The element to draw it on       |

What you chain goes on the label inside it, so the attributes of the button go on its `element`:

::Snippet{name="select-button#import"}

::Snippet{name="select-button#usage"}

## Examples

For accessible labelling and validation, prefer using a `Field` around the select, as in the form at the end of this page. See the related example: [Select Field](/docs/components/field#select-field).

### Small Size

::ComponentPreview{name="p-select-2" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### Large Size

::ComponentPreview{name="p-select-3" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### Disabled

A disabled select never opens, so this one has no state and draws no popup.

::ComponentPreview{name="p-select-4" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### Without Item Alignment

::ComponentPreview{name="p-select-5" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### With Groups

::ComponentPreview{name="p-select-6" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### With Label

::ComponentPreview{name="p-select-23" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### Multiple Selection

::ComponentPreview{name="p-select-7" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### With Icon

::ComponentPreview{name="p-select-8" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### Options with Icon

::ComponentPreview{name="p-select-9" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### With Object Values

A value is a string. Keep the rest of the object beside it in `items`, and find it there to draw the trigger.

::ComponentPreview{name="p-select-10" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### SelectButton with Combobox

Use `ComboboxTrigger` as the `element` of a `SelectButton` to create a combobox that looks like a select.

::ComponentPreview{name="p-combobox-18" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### Form Integration

::ComponentPreview{name="p-select-11" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}
