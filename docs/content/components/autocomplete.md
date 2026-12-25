---
title: Autocomplete
description: An input that suggests options as you type.
kit: Autocomplete
---

::ComponentPreview{name="p-autocomplete-1" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

## Installation

::Installation{name="autocomplete"}

## Usage

::Snippet{name="autocomplete#import"}

::Snippet{name="autocomplete#items"}

::Snippet{name="autocomplete#usage"}

Whether the popup is open and the text in the input are fields of your Model. The autocomplete asks to change them, and your `update` decides:

::Snippet{name="autocomplete#update"}

The text is the value. Any text is allowed, and picking an item puts its label in the input. To choose from the items only, use a [Combobox](/docs/components/combobox).

## API Reference

`Autocomplete` comes from the kit. The other parts come from `#ui/autocomplete`: each takes `h`, the `autocomplete` your `view` is given and its options, and returns an element to chain attributes and children on. All but `AutocompleteValue` take a `class`.

### Autocomplete

The kit's component. It draws nothing itself: `view` returns one element, with the input and the popup in it. Spread `autocompleteDefaults` into its `props` for the placement of this design.

| Prop    | Type                                     | Description                                                |
| ------- | ---------------------------------------- | ---------------------------------------------------------- |
| `items` | an array of `{ label, value }`           | Every item. One can also have a `group`, and be `disabled` |
| `open`  | `boolean`                                | Whether the popup is open                                  |
| `value` | `string`                                 | The text in the input                                      |
| `mode`  | `"list" \| "both" \| "inline" \| "none"` | How the text and the items relate. `"list"` unless set     |

With the `mode` `"list"`, the text filters the items. `"both"` also shows the highlighted item in the input, `"inline"` only shows it, and `"none"` does neither.

Others are `autoHighlight`, `limit`, `filter`, `openOnInputClick`, `name`, `required` and `disabled`.

### AutocompleteInput

The input field component with extended features for size variants and addon support. It returns the `<input>`: chain the native attributes on it, such as `placeholder` and `aria-label`. The `class` goes on the frame around it.

| Option         | Type                                  | Default     | Description                                                                                                           |
| -------------- | ------------------------------------- | ----------- | --------------------------------------------------------------------------------------------------------------------- |
| `size`         | `"sm" \| "default" \| "lg" \| number` | `"default"` | The size variant of the input field. A number is the native `size` attribute                                          |
| `startAddon`   | an element or a string                | -           | What to display at the start (left side) of the input, such as an icon                                                |
| `showTrigger`  | `boolean`                             | `false`     | Whether to display a trigger button (chevron icon) on the right side of the input                                     |
| `showClear`    | `boolean`                             | `false`     | Whether to display a clear button (X icon) on the right side of the input, in the trigger's place, when there is text |
| `triggerProps` | `{ class, element }`                  | -           | Options of the trigger button. Its name is an `aria-label` on the `element`, `"Open popup"` unless set                |
| `clearProps`   | `{ class, element, keepMounted }`     | -           | Options of the clear button. Its name is an `aria-label` on the `element`, `"Clear"` unless set                       |
| `element`      | an `h.input`                          | `h.input`   | The element to draw it on. In a field, `field.control(h.input)`                                                       |

A `class` in `triggerProps` replaces the button's own classes. One in `clearProps` is added to those of the clear button.

To place a button yourself, draw an `AutocompleteTrigger` or an `AutocompleteClear`. The trigger has no look of its own: pass it to a button as its `element`. The clear button is `undefined` while there is no text, unless `keepMounted`. `AutocompleteValue` is the text of the input in a `<span>`.

### AutocompletePopup

The popup container that displays the autocomplete suggestions, with the layers around it. Draw it whether the autocomplete is open or not.

### AutocompleteList

A scrollable container for autocomplete items. Draw `autocomplete.items` in it, the ones that match the text, and not your own array.

| Option     | Type                 | Default | Description                                  |
| ---------- | -------------------- | ------- | -------------------------------------------- |
| `children` | an array of children | `[]`    | The items, or the groups                     |
| `element`  | an `h.div`           | `h.div` | The element of the list, inside its scroller |

### AutocompleteItem

An individual selectable autocomplete item.

| Option  | Type     | Description                     |
| ------- | -------- | ------------------------------- |
| `value` | `string` | The value of the item. Required |

### AutocompleteEmpty

Displays a message when no results are found. Draw it at all times: it takes no room while there are results.

### AutocompleteStatus

A line in the popup for a message such as a result count, which screen readers announce when it changes. It takes no room while it is empty.

### AutocompleteGroup

Groups related autocomplete items together. Give each item its `group`, and draw an `AutocompleteGroup` for each of `autocomplete.groups`, which leaves out a group without a match. The group has the `items` to draw in it. An `AutocompleteSeparator` between two draws a line.

With the prop `grid`, the arrow keys also move sideways: give each item its `row`, and draw an `AutocompleteRow` for each of a group's `rows`, with its `items` in it.

| Option  | Type     | Description                              |
| ------- | -------- | ---------------------------------------- |
| `group` | `string` | The `group` of the items in it. Required |

### AutocompleteGroupLabel

Displays a label for an autocomplete group, which it names.

| Option  | Type     | Description                              |
| ------- | -------- | ---------------------------------------- |
| `group` | `string` | The `group` it is the label of. Required |

## Examples

### Disabled

A disabled autocomplete never opens, so this one has no state and draws no popup.

::ComponentPreview{name="p-autocomplete-2" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### Small Size

::ComponentPreview{name="p-autocomplete-3" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### Large Size

::ComponentPreview{name="p-autocomplete-4" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### With Label

::ComponentPreview{name="p-autocomplete-5" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### Inline Autocomplete

Autofill the input with the highlighted item while navigating with arrow keys.

::ComponentPreview{name="p-autocomplete-6" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### Auto Highlight

Automatically highlight the first matching option.

::ComponentPreview{name="p-autocomplete-7" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### With Clear Button

::ComponentPreview{name="p-autocomplete-8" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### With Trigger and Clear Buttons

::ComponentPreview{name="p-autocomplete-9" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### With Start Addon

Display an icon or other element at the start of the input using the `startAddon` option.

::ComponentPreview{name="p-autocomplete-14" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### With Groups

::ComponentPreview{name="p-autocomplete-10" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### With Limit Results

::ComponentPreview{name="p-autocomplete-11" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### Async Search

::ComponentPreview{name="p-autocomplete-12" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### Form Integration

::ComponentPreview{name="p-autocomplete-13" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}
