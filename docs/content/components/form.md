---
title: Form
description: A form wrapper component that simplifies validation and submission.
kit: Form
---

::ComponentPreview{name="p-form-1" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

## Installation

::Installation{name="form"}

## Usage

::Snippet{name="form#import"}

::Snippet{name="form#usage"}

A submit reports the values of the controls that have a `name`. Your `update` judges them, and the field shows the outcome:

::Snippet{name="form#update"}

## API Reference

### Form

The kit's component. It draws nothing itself: `view` returns the `FormRoot`. Every submit emits `Submitted`, and the page never reloads. Its `fields` hold the first value of each name, and its `entries` every name and value, for a name used more than once.

The form doesn't validate, and turns off the checks of the browser. Judge the values in your `update` and pass each `Field` its outcome as `invalid`: the first invalid control then takes the focus. `Validation` from `effect/ui` keeps the values and the rules of a form in one place, as in the examples on this page.

### FormRoot

The `<form>`, from `#ui/form`, with no default layout. Pass a `class` for spacing and structure (for example `flex w-full flex-col gap-4` for a vertical field stack).

**Dialog, sheet, drawer:** Place the `DialogHeader` (or sheet/drawer header) **outside** the form. Wrap only the `DialogPanel` and the `DialogFooter` in a `FormRoot` with `class: "contents"`. The `contents` display value keeps panel and footer participating correctly in the popup flex layout without nesting the header inside the `<form>`. The first example of the [Dialog](/docs/components/dialog) does this.

## Examples

### Using with Schema

`Validation.Rule.fromSchema` checks a value with a `Schema`.

::ComponentPreview{name="p-form-2" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}
