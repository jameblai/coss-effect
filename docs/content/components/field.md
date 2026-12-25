---
title: Field
description: A component that provides labelling and validation for form controls.
kit: Field
---

::ComponentPreview{name="p-field-1" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

## Installation

::Installation{name="field"}

## Usage

::Snippet{name="field#import"}

::Snippet{name="field#usage"}

The value is a field of your Model, and so is what you need to judge it. Your `view` tells the field whether it is `invalid`:

::Snippet{name="field#update"}

## API Reference

`Field` comes from the kit. The other parts come from `#ui/field`: each takes `h`, all but `FieldItem` take the `field` your `view` is given, and each returns an element to chain attributes and children on. All take a `class`.

### Field

The kit's component. It draws nothing itself: `view` returns one element, with the label and the control in it. It points the label at the control, and the control at its description and its error for screen readers. Two fields in one view each need a `key`.

| Prop        | Type      | Description                                                    |
| ----------- | --------- | -------------------------------------------------------------- |
| `invalid`   | `boolean` | `true` shows the error. Leave it out until the value is judged |
| `described` | `boolean` | Whether you draw a `FieldDescription`                          |
| `disabled`  | `boolean` | Disables the control, dims the label and hides the error       |
| `dirty`     | `boolean` | Whether the value differs from the one it started with         |
| `filled`    | `boolean` | Whether there is a value                                       |
| `id`        | `string`  | The id of the control. Generated when left out                 |

A control joins the field through its element. What to pass depends on the control:

- A single control, such as an `Input`, a `Textarea`, a `Checkbox`, a `Switch`, a `ComboboxInput` or a `NumberFieldInput`, takes `field.control(h.input)` as its `element`, with `h.textarea` or `h.button` when that is its tag. One of your own is `field.control(h.input)` itself.
- A `Slider` takes it for its thumb, as `input: () => field.control(h.input)`.
- A group of checkboxes or radios goes in `field.group(...)`, and each of them takes `field.member(h.button)`. A `FieldLegend` names the group. The slots of an `OTPField` are such a group too, each on `field.member(h.input)`.
- A select goes in `field.focusWithin(FieldRoot(h, field))`, and its trigger takes `field.member(h.button)`. Its own `SelectLabel` names it.

The field disables the element it is given. A control with parts around that element, such as a `Slider`, a `NumberField` or an `OTPField`, also needs `disabled: field.disabled` in its `props`.

The field doesn't validate. Check the value yourself, or with `Validation` from `effect/ui`, whose result `fieldValidationProps` from the kit turns into `props`, as in [With Error](#with-error). For markup that depends on the state, read `field.invalid`, `field.valid`, `field.touched`, `field.focused`, `field.dirty`, `field.filled` and `field.disabled`.

### FieldRoot

Root element, a flex column around the label, the control and the texts. Takes an `element` to draw it on another tag.

### FieldLabel

Label for the control on `field.control`. It can stand beside the control or around it.

### FieldLegend

The name of a group of controls, in the look of a `FieldLabel`. Always draw it with `field.group`, which points at it.

### FieldItem

Container for one checkbox or radio of a group. Put a `FieldLabel` around the control, and clear its `for` with `.attr("for", undefined)`: it points at `field.control`, which a group doesn't have.

| Option     | Type      | Default | Description                                    |
| ---------- | --------- | ------- | ---------------------------------------------- |
| `disabled` | `boolean` | `false` | Dims the label. Disable the control itself too |

### FieldDescription

Description text for the field, with muted foreground color. It needs `described: true` in the `props` of the field, and fails without it.

### FieldError

Error message for the field, with destructive foreground color. It is `undefined` unless the field is invalid and enabled, so chain its message with `?.children`.

## Examples

### Required Field

::ComponentPreview{name="p-field-2" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### Disabled Field

::ComponentPreview{name="p-field-3" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### With Error

Enter an invalid email address and press enter to see the error.

::ComponentPreview{name="p-field-4" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### With Validity

What `Validation` says about the value, as you type and once you press enter.

::ComponentPreview{name="p-field-5" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### Input Group

::ComponentPreview{name="p-field-6" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### Autocomplete Field

::ComponentPreview{name="p-field-7" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### Combobox Field

::ComponentPreview{name="p-field-8" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### Combobox Multiple Field

::ComponentPreview{name="p-field-9" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### Textarea Field

::ComponentPreview{name="p-field-10" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### Select Field

::ComponentPreview{name="p-field-11" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### Checkbox Field

::ComponentPreview{name="p-field-12" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### Checkbox Group Field

::ComponentPreview{name="p-field-13"}

### Radio Group Field

::ComponentPreview{name="p-field-14" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### Switch Field

::ComponentPreview{name="p-field-15"}

### Slider Field

::ComponentPreview{name="p-field-16" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### Number Field

::ComponentPreview{name="p-field-17" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### Complete Form Example

::ComponentPreview{name="p-field-18" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}
