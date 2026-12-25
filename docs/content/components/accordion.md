---
title: Accordion
description: A set of collapsible panels with headings and content.
kit: Accordion
---

::ComponentPreview{name="p-accordion-1" align="start" class="**:data-[slot=preview]:w-full sm:**:data-[slot=preview]:max-w-[80%]"}

## Installation

::Installation{name="accordion"}

## Usage

::Snippet{name="accordion#import"}

::Snippet{name="accordion#usage"}

Which items are open is a field of your Model, an array of their values. The accordion reports the new array, and your `update` stores it:

::Snippet{name="accordion#update"}

## API Reference

`Accordion` and `AccordionItem` come from the kit. The other parts come from `#ui/accordion`: `AccordionRoot` takes `h` and the `accordion` your `view` is given, the others `h` and the `item`. Each returns an element to chain attributes and children on, and takes a `class`.

### Accordion

The kit's component. It draws nothing itself: `view` returns an `AccordionRoot`, with the items in it.

| Prop               | Type       | Default | Description                                                                                                           |
| ------------------ | ---------- | ------- | --------------------------------------------------------------------------------------------------------------------- |
| `value`            | `string[]` | -       | The values of the open items. Required                                                                                |
| `multiple`         | `boolean`  | `false` | Whether several items can be open at once. Otherwise opening an item closes the others                                |
| `disabled`         | `boolean`  | `false` | Disables every item                                                                                                   |
| `keepMounted`      | `boolean`  | `false` | Keeps the closed panels in the page, hidden                                                                           |
| `hiddenUntilFound` | `boolean`  | `false` | Keeps the closed panels in the page, where the browser's find-in-page searches them and asks to open the one it finds |

Its event is `Toggled`, with the new `value`: the open items after the press.

### AccordionRoot

Root element around the items.

### AccordionItem

The kit's component for an individual item. Call one for each, with a `key`: `view` returns an `AccordionItemRoot`, with the trigger and the panel in it. The `Toggled` event of the accordion covers its items, so an item needs no `onEmit`.

| Prop       | Type      | Default | Description                                                                      |
| ---------- | --------- | ------- | -------------------------------------------------------------------------------- |
| `value`    | `string`  | -       | Names the item in the accordion's `value`. Unique within the accordion. Required |
| `disabled` | `boolean` | `false` | Disables this item                                                               |

`keepMounted` and `hiddenUntilFound` work here too, for this item's panel.

### AccordionItemRoot

Individual accordion item container, with bottom border styling. The last child of the accordion has no border, so return this from the item's `view` with no element around it.

### AccordionTrigger

Trigger button that toggles the accordion panel, in an `<h3>`. Includes a built-in chevron icon that rotates when expanded.

### AccordionPanel

Collapsible content panel with animated height transitions. It is `undefined` once the item has closed, unless it is kept in the page, so chain its children with `?.children`. A `class` goes on the padded box around the content. Also exported as `AccordionContent`.

## Examples

### Single Accordion

::ComponentPreview{name="p-accordion-2" align="start" class="**:data-[slot=preview]:w-full sm:**:data-[slot=preview]:max-w-[80%]"}

### Multiple Accordion

::ComponentPreview{name="p-accordion-3" align="start" class="**:data-[slot=preview]:w-full sm:**:data-[slot=preview]:max-w-[80%]"}

### Controlled Accordion

::ComponentPreview{name="p-accordion-4" align="start" class="**:data-[slot=preview]:w-full sm:**:data-[slot=preview]:max-w-[80%]"}
