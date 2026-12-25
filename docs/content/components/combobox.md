---
title: Combobox
description: An input combined with a list of predefined items to select.
kit: Combobox
---

::ComponentPreview{name="p-combobox-1" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

## Installation

::Installation{name="combobox"}

## Usage

### Single Selection

::Snippet{name="combobox#import"}

::Snippet{name="combobox#fruits"}

::Snippet{name="combobox#usage"}

Whether the popup is open, what is selected and the text in the input are fields of your Model. The combobox asks to change them, and your `update` decides:

::Snippet{name="combobox#update"}

An item is a `label` to show and a `value` to select, both strings. When your source items are other objects, map them:

::Snippet{name="combobox#items"}

### Multiple Selection

With `multiple`, the value is an array, and the input stands after a chip for each selected item. The `update` answers the same four events.

::Snippet{name="combobox-multiple#import"}

::Snippet{name="combobox-multiple#usage"}

## API Reference

`Combobox` comes from the kit. The other parts come from `#ui/combobox`: each takes `h`, the `combobox` your `view` is given and its options, and returns an element to chain attributes and children on. All but `ComboboxValue` take a `class`.

### Combobox

The kit's component. It draws nothing itself: `view` returns one element, with the input and the popup in it. Spread `comboboxDefaults` into its `props` for the placement of this design.

| Prop           | Type                                  | Description                                                        |
| -------------- | ------------------------------------- | ------------------------------------------------------------------ |
| `items`        | an array of `{ label, value }`        | Every item. One can also have a `group`, and be `disabled`         |
| `open`         | `boolean`                             | Whether the popup is open                                          |
| `value`        | `string`, an array of them, or `null` | What is selected                                                   |
| `inputValue`   | `string`                              | The text in the input                                              |
| `multiple`     | `boolean`                             | Whether to allow multiple selection                                |
| `inputInPopup` | `boolean`                             | Whether the input is in the popup, opened from a `ComboboxTrigger` |

Others are `autoHighlight`, `limit`, `filter`, `placeholder`, `name`, `required` and `disabled`.

### ComboboxInput

The input field component for single selection mode with extended features for size variants and addon support. It returns the `<input>`: chain the native attributes on it, such as `placeholder` and `aria-label`. The `class` goes on the frame around it.

| Option         | Type                                  | Default     | Description                                                                                                              |
| -------------- | ------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------ |
| `size`         | `"sm" \| "default" \| "lg" \| number` | `"default"` | The size variant of the input field. A number is the native `size` attribute                                             |
| `startAddon`   | an element or a string                | -           | What to display at the start (left side) of the input, such as an icon                                                   |
| `showTrigger`  | `boolean`                             | `true`      | Whether to display a trigger button (chevron icon) on the right side of the input                                        |
| `showClear`    | `boolean`                             | `false`     | Whether to display a clear button (X icon) on the right side of the input, in the trigger's place, when there is a value |
| `triggerProps` | `{ class, element }`                  | -           | Options of the trigger button. Its name is an `aria-label` on the `element`, `"Open popup"` unless set                   |
| `clearProps`   | `{ class, element, keepMounted }`     | -           | Options of the clear button. Its name is an `aria-label` on the `element`, `"Clear"` unless set                          |
| `element`      | an `h.input`                          | `h.input`   | The element to draw it on. In a field, `field.control(h.input)`                                                          |

A `class` in `triggerProps` or `clearProps` replaces the button's own classes.

To place the clear button yourself, draw a `ComboboxClear`. It has no look of its own and no icon: chain one on it. It is `undefined` while there is nothing to clear, unless `keepMounted`.

### ComboboxPopup

The popup container that displays the combobox options, with the layers around it. Draw it whether the combobox is open or not.

### ComboboxList

A scrollable container for combobox items. Draw `combobox.items` in it, the ones that match the text, and not your own array.

| Option     | Type                 | Default | Description                                  |
| ---------- | -------------------- | ------- | -------------------------------------------- |
| `children` | an array of children | `[]`    | The items, or the groups                     |
| `element`  | an `h.div`           | `h.div` | The element of the list, inside its scroller |

### ComboboxItem

An individual selectable combobox item, with a tick while it is selected. What you chain goes on the label inside it: an attribute of the item itself goes on its `element`.

| Option    | Type       | Default | Description                     |
| --------- | ---------- | ------- | ------------------------------- |
| `value`   | `string`   | -       | The value of the item. Required |
| `element` | an `h.div` | `h.div` | The element to draw it on       |

### ComboboxEmpty

Displays a message when no results are found. Draw it at all times: it takes no room while there are results.

### ComboboxStatus

A line in the popup for a message such as a result count, which screen readers announce when it changes. It takes no room while it is empty.

### ComboboxGroup

Groups related combobox items together. Give each item its `group`, and draw a `ComboboxGroup` for each of `combobox.groups`, which leaves out a group without a match. The group has the `items` to draw in it. A `ComboboxSeparator` between two draws a line.

With the prop `grid`, the arrow keys also move sideways: give each item its `row`, and draw a `ComboboxRow` for each of a group's `rows`, with its `items` in it.

| Option  | Type     | Description                              |
| ------- | -------- | ---------------------------------------- |
| `group` | `string` | The `group` of the items in it. Required |

### ComboboxGroupLabel

Displays a label for a combobox group, which it names.

| Option  | Type     | Description                              |
| ------- | -------- | ---------------------------------------- |
| `group` | `string` | The `group` it is the label of. Required |

### ComboboxChips

Container for displaying selected chips in multiple selection mode. Draw a `ComboboxChip` for each of `combobox.selectedItems` in it, then the `ComboboxChipsInput`.

| Option       | Type                   | Description                                                |
| ------------ | ---------------------- | ---------------------------------------------------------- |
| `startAddon` | an element or a string | What to display at the start (left side) of the chips area |

### ComboboxChipsInput

The input field component for use inside `ComboboxChips` in multiple selection mode. This is a minimal input without the wrapper, trigger, or clear button.

| Option    | Type                                  | Default     | Description                                                                            |
| --------- | ------------------------------------- | ----------- | -------------------------------------------------------------------------------------- |
| `size`    | `"sm" \| "default" \| "lg" \| number` | `"default"` | The size variant of the whole `ComboboxChips`. A number is the native `size` attribute |
| `element` | an `h.input`                          | `h.input`   | The element to draw it on. In a field, `field.control(h.input)`                        |

### ComboboxChip

An individual chip representing a selected item in multiple selection mode, with a `ComboboxChipRemove`, the button that removes it. A `class` replaces its own classes.

| Option        | Type                 | Description                                                                                       |
| ------------- | -------------------- | ------------------------------------------------------------------------------------------------- |
| `value`       | `string`             | The value it stands for. Required                                                                 |
| `removeProps` | `{ class, element }` | Options of the remove button. Its name is an `aria-label` on the `element`, `"Remove"` unless set |

### ComboboxValue

Displays the label of the selected item in a `ComboboxTrigger`, for a combobox with `inputInPopup`. With several, they have commas between them, and with none it is the combobox's `placeholder`.

`ComboboxTrigger` has no look of its own: pass it to a button as its `element`, and name it with an `aria-label`.

## Examples

### Disabled

A disabled combobox never opens, so this one has no state and draws no popup.

::ComponentPreview{name="p-combobox-2" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### Small Size

::ComponentPreview{name="p-combobox-3" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### Large Size

::ComponentPreview{name="p-combobox-4" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### With Label

::ComponentPreview{name="p-combobox-5" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### Auto Highlight

Automatically highlight the first matching option.

::ComponentPreview{name="p-combobox-6" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### With Clear Button

::ComponentPreview{name="p-combobox-7" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### With Groups

::ComponentPreview{name="p-combobox-8" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### With Multiple Selection

::ComponentPreview{name="p-combobox-9" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### With Start Addon

Display an icon or other element at the start of the input using the `startAddon` option.

::ComponentPreview{name="p-combobox-13" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### With Start Addon - Multiple

Use the `startAddon` option on `ComboboxChips` to display an icon at the start when using multiple selection.

::ComponentPreview{name="p-combobox-14" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### With Input Inside Popup

::ComponentPreview{name="p-combobox-10" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### With Select-like Button

Use `ComboboxTrigger` as the `element` of a `SelectButton` to make the combobox trigger look like a select.

::ComponentPreview{name="p-combobox-18" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### Form Integration

::ComponentPreview{name="p-combobox-11" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}

### Form Integration - Multiple

::ComponentPreview{name="p-combobox-12" class="**:data-[slot=preview]:w-full **:data-[slot=preview]:max-w-64"}
