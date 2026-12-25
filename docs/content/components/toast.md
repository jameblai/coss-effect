---
title: Toast
description: A temporary notification that appears on screen to inform users.
kit: Toast
---

::ComponentPreview{name="p-toast-1"}

## Installation

::Installation{name="toast"}

Draw `ToastProvider` and `AnchoredToastProvider` once, around your app:

::Snippet{name="toast-provider#import"}

::Snippet{name="toast-provider#provider"}

## Usage

A toast is a message to `toastManager` or `anchoredToastManager`. The `update` of any component below the providers can send one:

::Snippet{name="toast#import"}

### Stacked Toasts

::Snippet{name="toast#stacked"}

You choose the `id` of each toast, so that you can update or close it later. Toasts stack when their `id` differs.

By default, toasts appear in the **bottom-right** corner. You can change this by setting the `position` option of the `ToastProvider`.

Allowed values: `top-left`, `top-center`, `top-right`, `bottom-left`, `bottom-center`, `bottom-right`. For example:

::Snippet{name="toast-provider#position"}

### Deduplicated toasts (upsert)

Give every toast about the same thing the same `id`. If a toast with that `id` already shows, it is updated in place and its auto-dismiss timer starts again. The toast replays a short re-notify animation on each update.

::Snippet{name="toast#deduplicated"}

::ComponentPreview{name="p-toast-10"}

### Anchored Toasts

For toasts positioned relative to a specific element, use `anchoredToastManager`. The `anchor` is the `id` of that element, which can be anywhere on the page:

::Snippet{name="toast#anchored"}

You can also style anchored toasts like tooltips with `data: { tooltipStyle: true }`. In the tooltip style, only the `title` is displayed (description and other content are ignored):

::Snippet{name="toast#tooltip-style"}

::ComponentPreview{name="p-toast-12"}

## API Reference

Everything comes from `#ui/toast`. The providers draw the toasts, so there are no parts for you to put together: a toast is its fields.

### ToastProvider

Holds the stacked toasts and draws them, in front of the page and of open dialogs. Its options:

| Option        | Type                                                                                              | Default          | Description                                                                                                      |
| ------------- | ------------------------------------------------------------------------------------------------- | ---------------- | ---------------------------------------------------------------------------------------------------------------- |
| `position`    | `"top-left" \| "top-center" \| "top-right" \| "bottom-left" \| "bottom-center" \| "bottom-right"` | `"bottom-right"` | Where on the screen the toasts stack                                                                             |
| `timeout`     | `number`                                                                                          | `5000`           | Milliseconds before a toast closes, unless it has a `timeout` of its own. `0` keeps toasts until they are closed |
| `limit`       | `number`                                                                                          | `3`              | How many toasts show at once. Older ones wait, hidden, until newer ones close                                    |
| `onDismissed` | `(id: string) => Msg \| undefined`                                                                | -                | The message for a toast that timed out, or that the user closed. A toast you close yourself sends none           |
| `children`    | an array of children                                                                              | `[]`             | Your app. Only the components in here can post toasts                                                            |

The timers wait while the pointer or the keyboard focus is on the toasts, and while the window is in the background.

### AnchoredToastProvider

Holds the toasts anchored to specific elements. Use with `anchoredToastManager`. It takes the options of `ToastProvider`, except `position`.

### toastManager

Shows, changes and closes stacked toasts, by these messages:

| Message                                      | Description                                                                                                    |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `{ _tag: "RequestedAdd", toast }`            | Shows a toast. When one with its `id` already shows, it takes its place instead of stacking a duplicate        |
| `{ _tag: "RequestedUpdate", id, ...fields }` | Changes only the fields you name, such as `title` and `type`, on a toast that shows. A closed one stays closed |
| `{ _tag: "RequestedClose", id }`             | Closes a toast                                                                                                 |

A toast has these fields:

| Field             | Type                                                                   | Default | Description                                                                                                                               |
| ----------------- | ---------------------------------------------------------------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `id`              | `string`                                                               | -       | Names the toast. Required                                                                                                                 |
| `title`           | `string`                                                               | -       | Title text for the toast                                                                                                                  |
| `description`     | `string`                                                               | -       | Description text for the toast                                                                                                            |
| `type`            | `"success"`, `"error"`, `"info"`, `"warning"`, `"loading"` or your own | -       | Picks the icon. Your own has none. A `"loading"` toast never times out                                                                    |
| `timeout`         | `number`                                                               | -       | Milliseconds before the toast closes, over the one of the provider                                                                        |
| `priority`        | `"low" \| "high"`                                                      | `"low"` | `"high"` announces the toast to screen readers at once                                                                                    |
| `dismissible`     | `boolean`                                                              | `true`  | When `false`, Escape and a swipe don't close the toast                                                                                    |
| `actionProps`     | `{ children: string }`                                                 | -       | Adds an action button with this label                                                                                                     |
| `data`            | `{ rootProps, tooltipStyle }`                                          | -       | `rootProps` are attributes for the toast's element, and `tooltipStyle` draws an anchored toast like a tooltip                             |
| `positionerProps` | `{ anchor, side, align, sideOffset }`, among others                    | -       | Where an anchored toast shows. `anchor` is required for it to show, `side` is `"top"` unless set, `align` `"center"` and `sideOffset` `4` |

The user closes a toast with a swipe towards the nearest edge of the screen, or with Escape while it has the focus, which F6 moves to the toasts. An anchored toast has no swipe. Neither has a close button.

To answer the action button, a component lists `toastManager` in its `reads`. Its `onChange` gets the `id` of the toast whose button was pressed, and returns a message: see [With Action](#with-action).

Code outside the components, such as an Effect service, posts with `Toaster` from the kit. Provide `Toaster.layer` to your app, and draw `ToasterRelay(h, {})` in the children of the `ToastProvider`, outside the `AnchoredToastProvider`.

### anchoredToastManager

Takes the messages of `toastManager`, for toasts next to an element. A toast without `positionerProps.anchor` isn't shown. Repeated toasts with the same `id` update in place, same as stacked toasts.

### ToastData

The schema and the type of a toast, for one that is in your own props or messages.

## Examples

### With Status

::ComponentPreview{name="p-toast-2"}

### Loading

::ComponentPreview{name="p-toast-3"}

### With Action

::ComponentPreview{name="p-toast-4"}

### Promise

A toast that follows a `Command` is two messages with one `id`: a loading toast when the command starts, and an update with what it ends in.

::ComponentPreview{name="p-toast-5"}

### With Varying Heights

::ComponentPreview{name="p-toast-6"}

### Copy Button with Anchored Toast

::ComponentPreview{name="p-toast-7"}

### Submit Button with Error Toast

::ComponentPreview{name="p-toast-8"}
