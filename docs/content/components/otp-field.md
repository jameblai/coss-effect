---
title: OTP Field
description: A segmented input for one-time passwords and verification codes.
kit: OTPField
---

::ComponentPreview{name="p-otp-field-1"}

This component draws the kit's `OTPField`.

## Installation

::Installation{name="otp-field"}

## Usage

::Snippet{name="otp-field#import"}

::Snippet{name="otp-field#usage"}

The code is a field of your Model, a `Redacted` string, which keeps it out of the logs. The field asks for each new code, and your `update` stores it:

::Snippet{name="otp-field#update"}

## API Reference

`OTPField` comes from the kit. The other parts come from `#ui/otp-field`: each takes `h`, all but `OTPFieldSeparator` take the `otpField` your `view` is given, and each returns an element to chain attributes on. Each takes a `class`.

Each slot is a real `<input>`. Draw as many as the `length`, each with its own `index`.

### OTPField

The kit's component. It draws nothing itself: `view` returns the `OTPFieldRoot`. Its `props`:

| Prop             | Type                                               | Default     | Description                                                       |
| ---------------- | -------------------------------------------------- | ----------- | ----------------------------------------------------------------- |
| `value`          | `Redacted<string>`                                 | -           | The code. Required                                                |
| `length`         | `number`                                           | -           | The number of characters. Required                                |
| `validationType` | `"numeric" \| "alpha" \| "alphanumeric" \| "none"` | `"numeric"` | Which characters are accepted. `"none"` takes all but white space |
| `mask`           | `boolean`                                          | `false`     | When `true`, masks entered characters in each slot                |
| `id`             | `string`                                           | -           | The `id` of the first slot, for a label to point at               |
| `name`           | `string`                                           | -           | The name a form submits the whole code under                      |
| `autoSubmit`     | `boolean`                                          | `false`     | Submits the form around it once the code is complete              |

Others are `inputMode`, `autoComplete`, `disabled`, `readOnly`, `required` and `form`.

`Updated` asks for a new code. `Completed` reports that typing or a paste filled every slot, and `Rejected` the text in which the field left out characters.

### OTPFieldRoot

The row of slots. Name it with an `aria-label`, or in a `Field` with a `FieldLegend`: pass `field.group(h.div)` as the `element` here, and `field.member(h.input)` as the `element` of each slot. A field that can be disabled also passes `disabled: field.disabled` in the `props`.

| Option    | Type                    | Default     | Description                            |
| --------- | ----------------------- | ----------- | -------------------------------------- |
| `size`    | `"default" \| "lg"`     | `"default"` | Size applied to all slots in the field |
| `element` | an element with content | `h.div`     | The element to draw it on              |

### OTPFieldInput

Renders one OTP character input.

| Option    | Type         | Default   | Description                                                        |
| --------- | ------------ | --------- | ------------------------------------------------------------------ |
| `index`   | `number`     | -         | The place of the slot in the code, from 0. Required                |
| `element` | an `h.input` | `h.input` | The input to draw it on, such as a field's `field.member(h.input)` |

Each slot takes its name from the root's and its position, such as "Verification code 2 of 6". For a language other than English, chain an `aria-label` on every slot.

### OTPFieldSeparator

Visual separator between slot groups, a short dash. It is a `Separator`.

## Examples

### Large

::ComponentPreview{name="p-otp-field-2"}

### With Separator

::ComponentPreview{name="p-otp-field-3"}

### With Label

The `<label>` in the legend points at the `id` of the field, so a press on it moves focus to the first slot.

::ComponentPreview{name="p-otp-field-4"}

### Custom normalization

Set `validationType: "none"` and change the code in your `update` when you need to normalize pasted input before it reaches your Model, or to enforce custom character rules. Use `inputMode` for the virtual keyboard hint. The field only knows about the characters it leaves out itself, so your `update` also reacts to the ones it drops. Pasted text is cut to the `length` before your `update` sees it.

::ComponentPreview{name="p-otp-field-6"}

### Auto Validation

::ComponentPreview{name="p-otp-field-7"}

### Alphanumeric

Use `validationType: "alphanumeric"` for recovery, backup, or invite codes that mix letters and numbers.

::ComponentPreview{name="p-otp-field-8"}

### Placeholder hints

Each slot is a real `<input>`, so `placeholder` and CSS behave as usual. Hide the placeholder on focus when the active slot should not show a hint.

::ComponentPreview{name="p-otp-field-9"}

### Masked entry

Pass `mask` in the `props` when the code should be obscured while it is typed (e.g. shared screens).

::ComponentPreview{name="p-otp-field-10"}
