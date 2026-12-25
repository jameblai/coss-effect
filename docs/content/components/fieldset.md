---
title: Fieldset
description: A native fieldset element with a legend.
kit: Fieldset
---

::ComponentPreview{name="p-fieldset-1" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

## Installation

::Installation{name="fieldset"}

## Usage

::Snippet{name="fieldset#import"}

::Snippet{name="fieldset#usage"}

## API Reference

`Fieldset` comes from the kit. The other parts come from `#ui/fieldset`: each takes `h` and the `fieldset` your `view` is given, and returns an element to chain attributes and children on. Both take a `class`.

### Fieldset

The kit's component. It draws nothing itself: `view` returns one element, with the legend and the fields in it. With `disabled: true` in its `props`, every control inside is disabled, and each `Field` shows it.

Use it for several fields, each with its own label. A group of checkboxes or radios is one [Field](/docs/components/field) with a `FieldLegend` instead.

### FieldsetRoot

Root element, a `<fieldset>`. It has no layout of its own: pass a `class` for it, such as `flex w-full flex-col gap-6` for a vertical stack of fields.

### FieldsetLegend

Legend for the fieldset, with semibold font weight. Always draw it: the fieldset takes its name from it.
