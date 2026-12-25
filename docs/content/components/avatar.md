---
title: Avatar
description: An image element with a fallback for representing the user.
kit: Avatar
---

::ComponentPreview{name="p-avatar-1"}

## Installation

::Installation{name="avatar"}

## Usage

::Snippet{name="avatar#import"}

::Snippet{name="avatar#usage"}

The image's address goes to the `Avatar`, which loads it. The fallback remains visible while the image loads or if it fails. `loading="lazy"` on the image has no effect, as the image is loaded before it is drawn.

Several avatars in one view each need a `key`.

## Sizing

Every dimension of an avatar comes from one inherited custom property, `--avatar-size`. It defaults to 32px, and the font size, the group overlap, the gap and the initials nudge are all derived from it.

Set it on the avatar, on a group, or on any ancestor:

::Snippet{name="avatar#sizing"}

A `size-*` utility still resizes a single avatar, because tailwind-merge replaces the base size utility. It does **not** update `--avatar-size`, so the font size and any group geometry stay at the inherited value. Prefer `--avatar-size` and reach for `size-*` only when you want the box to change and nothing else.

::ComponentPreview{name="p-avatar-3"}

Because the property is inherited, one declaration on a container sizes every avatar inside it.

## API Reference

`Avatar` comes from the kit. The other parts come from `#ui/avatar`: each takes `h`, the first three also take the `avatar` your `view` is given, and each returns an element to chain attributes on. All take a `class`.

### Avatar

The kit's component. It loads the image and draws nothing itself: `view` returns the `AvatarRoot`.

| Prop            | Type     | Default | Description                                                                       |
| --------------- | -------- | ------- | --------------------------------------------------------------------------------- |
| `src`           | `string` | -       | The address of the image. Without it and `srcSet`, the fallback shows             |
| `srcSet`        | `string` | -       | The addresses for other densities or widths, as in `srcset`. `sizes` goes with it |
| `fallbackDelay` | `number` | `0`     | Milliseconds to wait before showing the fallback                                  |

It also takes `crossOrigin` and `referrerPolicy`, for how the image is requested. In the `view`, `avatar.imageLoadingStatus` is `"loading"`, `"loaded"` or `"error"`.

### AvatarRoot

The frame around the image and the fallback, round by default and sized from `--avatar-size`.

| Option    | Type        | Default  | Description               |
| --------- | ----------- | -------- | ------------------------- |
| `element` | any element | `h.span` | The element to draw it on |

It renders a `<span>`. To make an avatar interactive, use `element` rather than wrapping it:

::Snippet{name="avatar#interactive"}

An interactive avatar needs an accessible name. `AvatarImage`'s `alt` supplies one, but only once the image has loaded, and the initials say little, so add `aria-label`.

### AvatarImage

Image element. It is `undefined` until the image has loaded, so chain an attribute with `?.attr`.

| Option | Type     | Default | Description                                   |
| ------ | -------- | ------- | --------------------------------------------- |
| `alt`  | `string` | -       | What the image shows, such as the user's name |

### AvatarFallback

Shown while the image loads or when it fails, and whenever no image is given. It is `undefined` otherwise, so chain its content with `?.children`.

It inherits its font size from the avatar, so it scales automatically. Override it on the fallback when a specific size is needed:

::Snippet{name="avatar#fallback"}

### AvatarGroup

Lays out overlapping avatars. Each avatar is masked with a circle matching its neighbour, so the avatars are separated by a **transparent gap rather than a ring**. The stack therefore holds its shape on gradients, images and translucent panels, where a ring tinted with the page background would not.

| Option    | Type                | Default   | Description                                 |
| --------- | ------------------- | --------- | ------------------------------------------- |
| `topmost` | `"first" \| "last"` | `"first"` | Which end of the stack stays a whole circle |

Geometry is derived from the inherited `--avatar-size`, so sizing a stack is the same gesture as sizing one avatar. Three further properties tune the layout, and all of them inherit:

| Property           | Default                                                   | Description                                                                             |
| ------------------ | --------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `--avatar-overlap` | `calc(var(--avatar-size) * 0.3)`                          | How far each avatar sits over the previous one                                          |
| `--avatar-gap`     | `calc(var(--avatar-size) / 16)`                           | Thickness of the transparent gap                                                        |
| `--avatar-nudge`   | `calc((var(--avatar-overlap) + var(--avatar-gap)) * 0.3)` | How far initials shift out of the clipped edge. Set to `0` to centre them geometrically |

::Snippet{name="avatar#group"}

**Constraints worth knowing:**

- Every avatar has to be a child of the group itself, with no element around it.
- Every avatar in a group must be the same size. The mask is positioned from the group's `--avatar-size`, so a per-avatar override misplaces the cut. Set the size on the group.
- A status dot or badge on a clipped avatar is clipped with it, and is cropped to the circle. Put one on the avatar that stays whole: the first with `topmost: "first"`, the last with `topmost: "last"`.
- Browsers without `mask-composite` (Chrome and Edge 111–119) fall back to a plain overlap with no gap. Nothing else degrades.

### AvatarGroupCount

The "+N" chip that ends a group. It is drawn like an avatar with a fallback, so it is sized, overlapped and clipped like its neighbours; its label uses `text-muted-foreground`. A `class` goes on the chip, and what you chain goes on the label in it.

::Snippet{name="avatar#count"}

## Examples

### Fallback Only

::ComponentPreview{name="p-avatar-2"}

### Different Radius

::ComponentPreview{name="p-avatar-4"}

### Group Avatars

::ComponentPreview{name="p-avatar-5"}

### Last Avatar On Top

Set `topmost: "last"` for the conventional order, where the last avatar is the one left intact.

::ComponentPreview{name="p-avatar-16"}
