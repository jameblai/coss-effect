---
title: Breadcrumb
description: Displays the path to the current resource using a hierarchy of links.
---

::ComponentPreview{name="p-breadcrumb-1"}

## Installation

::Installation{name="breadcrumb"}

## Usage

::Snippet{name="breadcrumb#import"}

::Snippet{name="breadcrumb#usage"}

## API Reference

This is a custom component: it isn't built on one of the kit, and keeps no state. Each part takes `h` and returns its element, to chain attributes and children on. Each takes a `class`.

### Breadcrumb

Root navigation container, a `<nav>` with `aria-label="breadcrumb"`.

### BreadcrumbList

Ordered list container for breadcrumb items.

### BreadcrumbItem

Individual breadcrumb item container.

### BreadcrumbLink

Link element for navigable breadcrumb items. Chain its `href` and its text. Supports the `element` option to draw it on another element.

| Option    | Type        | Default | Description                                                                 |
| --------- | ----------- | ------- | --------------------------------------------------------------------------- |
| `element` | any element | `h.a`   | The element to draw it on, such as the `MenuTrigger` of a crumb with a menu |

### BreadcrumbPage

Non-interactive element representing the current page. Includes `aria-current="page"`.

### BreadcrumbSeparator

Separator between breadcrumb items. Defaults to a chevron icon but accepts custom children.

### BreadcrumbEllipsis

Ellipsis indicator for collapsed breadcrumb items. It is hidden from screen readers, so a button around it needs an `aria-label`.

## Examples

### With custom separator

::ComponentPreview{name="p-breadcrumb-2"}
