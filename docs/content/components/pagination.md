---
title: Pagination
description: A pagination with page navigation, next and previous links.
---

::ComponentPreview{name="p-pagination-1"}

## Installation

::Installation{name="pagination"}

## Usage

::Snippet{name="pagination#import"}

::Snippet{name="pagination#usage"}

## API Reference

This is a custom component: it isn't built on one of the kit, and keeps no state. The current page is in the address, or a field of your Model. Each part takes `h` and returns its element, to chain attributes and children on. Each takes a `class`.

### Pagination

Root navigation container, a `<nav>` with `aria-label="pagination"`.

### PaginationContent

Unordered list container for pagination items.

### PaginationItem

Individual list item container.

### PaginationLink

Link element for page numbers. Chain its `href` and its number.

| Option     | Type                                             | Default  | Description                                                                                           |
| ---------- | ------------------------------------------------ | -------- | ----------------------------------------------------------------------------------------------------- |
| `isActive` | `boolean`                                        | -        | Highlights the link as the current page, with `aria-current="page"`                                   |
| `size`     | the sizes of a [Button](/docs/components/button) | `"icon"` | Controls the link size. `"default"` suits a word                                                      |
| `element`  | any element                                      | `h.a`    | Draw it on a different element, such as a `Button` that sends a message. It keeps the look of its own |

### PaginationPrevious

Link to the previous page. Includes a chevron left icon and "Previous" text, which is hidden on a small screen. Takes the options of `PaginationLink`, with `"default"` as its `size`.

It is named "Go to previous page" for screen readers. Chain an `aria-label` to name it in another language.

### PaginationNext

Link to the next page. Includes "Next" text and a chevron right icon. Otherwise the same as `PaginationPrevious`.

### PaginationEllipsis

Ellipsis indicator for skipped pages. Displays "..." and is hidden from screen readers.
