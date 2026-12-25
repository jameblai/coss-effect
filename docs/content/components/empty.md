---
title: Empty
description: A container for displaying empty state information.
---

::ComponentPreview{name="p-empty-1"}

## Installation

::Installation{name="empty"}

## Usage

::Snippet{name="empty#import"}

::Snippet{name="empty#usage"}

## API Reference

This is a custom component: it isn't built on one of the kit, and keeps no state. Each part takes `h` and returns an element to chain children on. Each takes a `class`.

### Empty

The main component of the empty state. Wraps the `EmptyHeader` and `EmptyContent` components.

::Snippet{name="empty#empty"}

### EmptyHeader

The `EmptyHeader` component wraps the empty media, title, and description.

::Snippet{name="empty#header"}

### EmptyMedia

Use the `EmptyMedia` component to display the media of the empty state such as an icon or an image. You can also use it to display other components such as an avatar.

| Option    | Type                  | Default     | Description                                                               |
| --------- | --------------------- | ----------- | ------------------------------------------------------------------------- |
| `variant` | `"default" \| "icon"` | `"default"` | `"icon"` draws the media on a small card, with two tilted cards behind it |

::Snippet{name="empty#media-icon"}

::Snippet{name="empty#media-avatar"}

### EmptyTitle

Use the `EmptyTitle` component to display the title of the empty state.

::Snippet{name="empty#title"}

### EmptyDescription

Use the `EmptyDescription` component to display the description of the empty state.

::Snippet{name="empty#description"}

### EmptyContent

Use the `EmptyContent` component to display the content of the empty state such as a button, input or a link.

::Snippet{name="empty#content"}
