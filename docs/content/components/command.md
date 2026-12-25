---
title: Command
description: A command palette component built with Dialog and Autocomplete for searching and executing commands.
kit: Autocomplete
---

::ComponentPreview{name="p-command-1"}

## Installation

::Installation{name="command"}

## Usage

::Snippet{name="command#import"}

::Snippet{name="command#items"}

::Snippet{name="command#usage"}

Whether the dialog is open and the text in the input are fields of your Model. Picking a command reports its label, with the reason `"item-press"`. Here the `update` stores it and closes the dialog:

::Snippet{name="command#update"}

## API Reference

A palette is two components of the kit: a `Dialog`, and an `Autocomplete` in its `CommandDialogPopup`. The other parts come from `#ui/command`. The ones that start with `CommandDialog` take `h` and the `dialog` the view of the `Dialog` is given. Of the rest, `CommandPanel`, `CommandShortcut` and `CommandFooter` take `h`, and the others `h` and the `command` the view of the `Autocomplete` is given. Each returns an element to chain attributes and children on, and takes a `class`.

### Autocomplete

The kit's component, which filters the commands as the user types. It draws nothing itself: `view` returns one element. In a dialog, call it inside the `CommandDialogPopup`, so that each opening starts on the first command again, and return its parts in `h.div.class("contents")`: that wrapper has no box, and the popup lays them out. Spread `commandDefaults` into its `props`: they make it a palette, whose list always shows.

| Prop            | Type                           | Default    | Description                                                                                            |
| --------------- | ------------------------------ | ---------- | ------------------------------------------------------------------------------------------------------ |
| `items`         | an array of `{ label, value }` | -          | The array of items to display in the command. One can also have a `group`, and be `disabled`. Required |
| `value`         | `string`                       | -          | The text in the input. Required                                                                        |
| `autoHighlight` | `boolean \| "always"`          | `"always"` | Controls automatic highlighting of items                                                               |
| `inline`        | `boolean`                      | `true`     | Draws the list in place, without a popup of its own                                                    |
| `keepHighlight` | `boolean`                      | `true`     | Whether the highlight stays when the pointer leaves the list                                           |
| `open`          | `boolean`                      | `false`    | It is for a popup, which a palette has none of. Leave it, so that Escape closes the dialog             |

These defaults are the ones of `commandDefaults`. Others are `limit`, `filter`, `loopFocus` and `disabled`.

### Dialog

The kit's component, around the `Autocomplete`. `props` takes `open`, whether the dialog is open, and `RequestedOpen` and `RequestedClose` ask to change it.

### CommandDialogTrigger

The trigger button that opens the command dialog. It has no look of its own: pass it to a button, `Button(h, { element: CommandDialogTrigger(h, dialog) })`.

### CommandDialogPopup

The popup content container that displays the command palette inside a dialog. It is `undefined` while the dialog is closed, so chain with `?.`. It has no title: name it with an `aria-label`.

It draws the layers around it, `CommandDialogPortal`, `CommandDialogBackdrop` and `CommandDialogViewport`, which you only need for a palette with other layers.

### CommandInput

The search input field with an integrated search icon. It returns the `<input>`: chain the native attributes on it, such as `placeholder`. The `class` goes on the frame around it.

| Option       | Type                                  | Default         | Description                                                                  |
| ------------ | ------------------------------------- | --------------- | ---------------------------------------------------------------------------- |
| `size`       | `"sm" \| "default" \| "lg" \| number` | `"lg"`          | The size variant of the input field. A number is the native `size` attribute |
| `startAddon` | an element or a string                | `SearchIcon(h)` | What to display at the start of the input                                    |

It has the `autofocus` attribute, so the dialog around it focuses it as it opens. The other options are the ones of an [AutocompleteInput](/docs/components/autocomplete#autocompleteinput).

### CommandList

A scrollable container for command items. Draw `command.items` in it, the ones that match the text, and not your own array.

| Option     | Type                 | Default | Description                                  |
| ---------- | -------------------- | ------- | -------------------------------------------- |
| `children` | an array of children | `[]`    | The items, or the groups                     |
| `element`  | an `h.div`           | `h.div` | The element of the list, inside its scroller |

### CommandPanel

A container with a bordered, elevated appearance for the `CommandEmpty` and the `CommandList`, between the input and the footer. Its bottom corners follow what comes after it, so put no element between it and a `CommandFooter`.

### CommandEmpty

Displays a message when no results are found. Draw it at all times: it takes no room while there are results.

### CommandGroup

Groups related command items together. Give each item its `group`, and draw a `CommandGroup` for each of `command.groups`, which leaves out a group without a match.

| Option  | Type     | Description                              |
| ------- | -------- | ---------------------------------------- |
| `group` | `string` | The `group` of the items in it. Required |

### CommandGroupLabel

Displays a label for a command group, which it names.

| Option  | Type     | Description                              |
| ------- | -------- | ---------------------------------------- |
| `group` | `string` | The `group` it is the label of. Required |

### CommandItem

An individual selectable command item.

| Option  | Type     | Description                     |
| ------- | -------- | ------------------------------- |
| `value` | `string` | The value of the item. Required |

### CommandSeparator

A visual separator between command groups or items, with vertical space around it. Draw one after each group: the last one in the list is hidden.

### CommandShortcut

Displays keyboard shortcuts in a styled `<kbd>` element, at the end of an item. It only shows the keys.

### CommandFooter

A footer section for displaying hints or additional keyboard shortcuts. It is a `<div>` with padding and a border.

## Examples

### With Keyboard Shortcut

You can add a keyboard shortcut to open the command palette. `mod` is Command or Ctrl, and the last two options let the shortcut close the palette too, from its input:

::Snippet{name="command#shortcut"}

Its message is one more of your `update`:

::Snippet{name="command#shortcut-update"}

### With Grouped Items

Give each item the name of its `group`:

::Snippet{name="command#grouped-items"}

Pass them as the `items` of the `Autocomplete`, and draw `command.groups`:

::Snippet{name="command#grouped-list"}

### Standalone Command (Without Dialog)

You can use the `Autocomplete` without a dialog around it:

::Snippet{name="command#standalone"}
