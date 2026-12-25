---
title: Button
description: A button or a component that looks like a button.
kit: Button
---

::ComponentPreview{name="p-button-1"}

## Installation

::Installation{name="button"}

## Usage

::Snippet{name="button#import"}

::Snippet{name="button#usage"}

## Link

You can use the `element` option to draw a button on another tag. Here's an example of a link that looks like a button.

::Snippet{name="button#link"}

## API Reference

`Button` is the kit's button with a look. It returns the button's element, so chain the label with `.children` and any attribute with `.attr`.

### Button

A button component with variant, size, and loading states.

| Option    | Type                                                                                                      | Default     | Description                                                                                           |
| --------- | --------------------------------------------------------------------------------------------------------- | ----------- | ----------------------------------------------------------------------------------------------------- |
| `variant` | `"default" \| "destructive" \| "destructive-outline" \| "ghost" \| "link" \| "outline" \| "secondary"`    | `"default"` | Controls the button styling                                                                           |
| `size`    | `"default" \| "icon" \| "icon-lg" \| "icon-sm" \| "icon-xl" \| "icon-xs" \| "lg" \| "sm" \| "xl" \| "xs"` | `"default"` | Controls the button size                                                                              |
| `loading` | `boolean`                                                                                                 | `false`     | Shows a spinner and disables the button while loading                                                 |
| `onPress` | `Msg`                                                                                                     | -           | The message a press sends                                                                             |
| `props`   | `ButtonProps`                                                                                             | -           | The props of the kit's button: `disabled`, `type` (`"button"` unless set) and `focusableWhenDisabled` |
| `element` | an `h.button` or `h.a`                                                                                    | `h.button`  | The element to draw it on: a link, or a part of a kit component                                       |
| `class`   | `string`                                                                                                  | -           | Classes that win over the button's own                                                                |

When `loading` is `true`, the component:

- Renders a spinner (`data-slot="button-loading-indicator"`)
- Adds `data-loading` on the button
- Forces the native `disabled` attribute, or `aria-disabled` with `focusableWhenDisabled`
- Preserves button width by hiding the content visually instead of removing it

A link has no `disabled` attribute, and is still followed while it is `loading`: leave its `href` out until it should work.

A button that is disabled while it has the focus loses it. With `focusableWhenDisabled` it keeps the focus, isn't faded, and sends no message. A press still reaches a kit part passed as `element`: disable the part too.

`buttonVariants` returns the button's classes as a string, for an element that `Button` can't draw. It takes `variant`, `size` and `class`.

## Examples

### Default

::ComponentPreview{name="p-button-1"}

### Outline

::ComponentPreview{name="p-button-2"}

### Secondary

::ComponentPreview{name="p-button-3"}

### Destructive

::ComponentPreview{name="p-button-4"}

### Destructive Outline

::ComponentPreview{name="p-button-5"}

### Ghost

::ComponentPreview{name="p-button-6"}

### Link

::ComponentPreview{name="p-button-7"}

### Extra-small Size

::ComponentPreview{name="p-button-8"}

### Small Size

::ComponentPreview{name="p-button-9"}

### Large Size

::ComponentPreview{name="p-button-10"}

### Extra-large Size

::ComponentPreview{name="p-button-11"}

### Disabled

::ComponentPreview{name="p-button-12"}

### Icon

::ComponentPreview{name="p-button-13"}

### Icon Small Size

::ComponentPreview{name="p-button-14"}

### Icon Large Size

::ComponentPreview{name="p-button-15"}

### With Icon

::ComponentPreview{name="p-button-16"}

### With Link

::ComponentPreview{name="p-button-17"}

### Loading (Built-in Option)

::ComponentPreview{name="p-button-41"}

### Loading (Custom Composition)

::ComponentPreview{name="p-button-18"}
