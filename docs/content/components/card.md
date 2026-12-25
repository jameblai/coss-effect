---
title: Card
description: A content container for grouping related information.
---

::ComponentPreview{name="p-card-1" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:flex **:data-[slot=preview]:justify-center"}

## Installation

::Installation{name="card"}

## Usage

::Snippet{name="card#import"}

::Snippet{name="card#usage"}

### CardFrame with header action

Use `CardFrame` when you need a framed layout with an action button in the header (e.g. "Add", "Connect"):

::Snippet{name="card-frame#import"}

::Snippet{name="card-frame#usage"}

### CardFrame with a table

For lists or data grids, render a [Table](/docs/components/table) with `variant: "card"` inside `CardFrame` so the grid matches the frame’s border and radius. See [Table in CardFrame](/docs/components/table#table-in-cardframe). Copy the table too if it is not already in the project.

## API Reference

This is a custom component: it isn't built on one of the kit, and keeps no state. Each part takes `h` and returns its element, a `<div>`, to chain attributes and children on. Each takes a `class`, and an `element` to draw it on another tag:

::Snippet{name="card#heading"}

### Card

Root container for the card. Its header, panel and footer have to be its own children, with no element around them: each is spaced by the others.

| Option    | Type        | Default | Description               |
| --------- | ----------- | ------- | ------------------------- |
| `element` | any element | `h.div` | The element to draw it on |

### CardHeader

Header section container.

### CardTitle

Title text for the card.

### CardDescription

Description text for the card.

### CardAction

Container for action buttons in the header. Automatically positions to the right.

### CardPanel

Main content area of the card. Also exported as `CardContent`.

### CardFooter

Footer section for the card, which lays its children out in a row. For a button in it that opens a popup, call the kit's component around the footer and return the footer from its `view`.

## CardFrame API Reference

`CardFrame` is an alternative layout for cards that groups a header, content, and footer with consistent styling and clipping. Use it when you need a framed card with optional header actions. Its parts take the same options as those of `Card`.

### CardFrame

Root container for the framed card layout. The first and the last of its children are drawn apart, so draw a popup inside a card, not beside it.

### CardFrameHeader

Header section for the frame. Contains title, description, and optionally `CardFrameAction`.

### CardFrameTitle

Title text for the frame.

### CardFrameDescription

Description text for the frame.

### CardFrameAction

Container for action buttons (e.g. "Add", "Edit") in the header. Place it after `CardFrameTitle` and `CardFrameDescription` inside `CardFrameHeader`, as their sibling. It is positioned at the end of the header via CSS grid, centered beside both. Use it for primary actions that apply to the entire frame.

### CardFrameFooter

Footer section for the frame.
