---
title: Table
description: A simple table component for displaying tabular data.
---

::ComponentPreview{name="p-table-1" class="**:data-[slot=preview]:w-full sm:**:data-[slot=preview]:max-w-4xl"}

## Installation

::Installation{name="table"}

## Usage

::Snippet{name="table#import"}

::Snippet{name="table#usage"}

## API Reference

Each part takes `h` and returns its element, to chain attributes and children on. Each takes a `class`.

### Table

The main table container component. Set `variant: "card"` for a card-style table: separated borders, rounded corners, and row surfaces that read as cards. That pairs well with a [Frame](/docs/components/frame) (page chrome) or [CardFrame](/docs/components/card) (card shell with optional header actions). The default variant is a simpler row layout with standard borders.

| Option    | Type                    | Default     | Description                                                                             |
| --------- | ----------------------- | ----------- | --------------------------------------------------------------------------------------- |
| `variant` | `"default" \| "card"`   | `"default"` | Controls the table styling                                                              |
| `element` | an element with content | `h.div`     | The box around the table, which scrolls sideways when the table is wider than its place |

What you chain, and the `class`, go on the `<table>` itself.

::Snippet{name="table#default"}

::Snippet{name="table#card"}

### TableHeader

Header section of the table containing column headers.

::Snippet{name="table#header"}

### TableBody

Body section of the table containing table rows and data.

::Snippet{name="table#body"}

### TableFooter

Footer section of the table, for totals.

::Snippet{name="table#footer"}

### TableRow

A row in the table. Tint a selected one with `data-state`:

::Snippet{name="table#row"}

### TableHead

A header cell in the table.

::Snippet{name="table#head"}

### TableCell

A data cell in the table. A cell with a checkbox is as narrow as the checkbox.

::Snippet{name="table#cell"}

### TableCaption

A caption for the table, drawn under it. It is the first child of the `Table`.

::Snippet{name="table#caption"}

## Examples

### Card-style table

Use `variant: "card"` when the grid itself should look like a set of cards (for example dashboards or standalone tables without an outer frame).

::ComponentPreview{name="p-table-5" class="**:data-[slot=preview]:w-full sm:**:data-[slot=preview]:max-w-4xl"}

### Table in CardFrame

Put the table in [CardFrame](/docs/components/card) so the grid sits inside the card shell (border, radius, clipping). Use `variant: "card"` on `Table`. The example below is static markup, without row selection.

::ComponentPreview{name="p-table-7" class="**:data-[slot=preview]:w-full sm:**:data-[slot=preview]:max-w-4xl"}

### Table in Frame

Wrap the table in a [Frame](/docs/components/frame) for a tinted border around it. Use `variant: "card"` on `Table` so rows keep the card-style treatment inside the frame.

::ComponentPreview{name="p-table-2" class="**:data-[slot=preview]:w-full sm:**:data-[slot=preview]:max-w-4xl"}

### Data table

You need no table library. The rows are an array, which your `view` draws as rows, and can sort and filter first. What the user picks is a field of your Model: here, the ids of the selected rows.

::ComponentPreview{name="p-table-6" class="**:data-[slot=preview]:w-full sm:**:data-[slot=preview]:max-w-4xl"}
