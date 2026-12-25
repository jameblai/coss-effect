---
title: Styling
description: A guide to styling components with the color system.
---

## Overview

The components are designed for specific color tokens that provide crisp, contrasted borders and enhanced visual depth. The tokens are coss ui's, and build upon [shadcn/ui's CSS variables approach](https://ui.shadcn.com/docs/theming).

The components use translucent borders instead of solid ones to ensure crisp, contrasted borders even when backgrounds lack sufficient contrast. These borders mix with bottom shadows to create enhanced contrast and visual depth.

You can give the tokens values of your own. Conventional solid border colors may result in borders and shadows that don't achieve the intended design quality.

## Installation

[Get Started](/docs/get-started) copies the theme as part of setting up a project. To add it by hand, paste the following into `src/styles/globals.css`:

::ComponentSource{file="src/styles/globals.css"}

Import it after Tailwind CSS:

```css title="src/app.css"
@import "tailwindcss";
@import "./styles/globals.css";
```

## Changing the Theme

Every color is a CSS variable. The ones under `:root` are the light theme, and the ones under `.dark` the dark theme. Edit them in `globals.css`, or set them again in your own stylesheet after the import:

```css title="src/app.css"
:root {
  --primary: var(--color-indigo-600);
  --primary-foreground: var(--color-white);
}

.dark {
  --primary: var(--color-indigo-500);
}
```

`--radius` sets the rounding of the small and middle-sized parts, such as buttons, inputs, menus and popovers: the classes from `rounded-sm` to `rounded-xl` are derived from it. A card, a dialog and the other large surfaces are `rounded-2xl`, which it leaves alone.

### Dark theme

The dark theme applies to everything inside an element with the class `dark`. Put it on `<html>`, so it reaches the page's background too:

```html title="index.html"
<html lang="en" class="dark" style="color-scheme: dark">
```

## Changing a Component

The parts of a component take a `class`. It is merged with their own classes, and where two of them conflict, such as two paddings, yours wins:

::Snippet{name="styling#class"}

Where a component can be another element, it takes an `element`. This one is a link with the look of a button:

::Snippet{name="styling#element"}

For a change you want everywhere, edit the file: it's yours. A button's variants and sizes are two objects at the top of `src/ui/button.ts`.

## Font Variables

The components use three CSS variables for typography:

- `--font-sans`: Body text, buttons, labels, and most UI elements
- `--font-mono`: Code and monospace text
- `--font-heading`: The titles of components like Dialog, Alert Dialog, Sheet, and Empty, through the `font-heading` class

You set the first two. The theme aliases `--font-heading` to `--font-sans`. Pair `font-heading` with a weight utility such as `font-bold` or `font-semibold` where needed.

### Custom fonts

Load your fonts with `@font-face`, or from a package, and name them in your stylesheet:

```css title="src/app.css"
@font-face {
  font-family: "My Sans";
  font-weight: 400 700;
  src: url("./fonts/my-sans.woff2") format("woff2");
}

:root {
  --font-sans: "My Sans", sans-serif;
  --font-mono: "My Mono", monospace;
}
```

For a separate heading font, point the theme's token at it, after the theme:

```css title="src/app.css"
@theme inline {
  --font-heading: "My Display", sans-serif;
}
```

The `font-sans` class on `<body>` sets the default font of the page. This site uses **Cal Sans** and **Paper Mono**, coss ui's fonts.

## Popups

Dialogs, popovers, selects, menus and tooltips are shown in the browser's top layer, which is above everything else on the page. You need no `z-index` and no `isolation` for them.

A popup stays where you draw it in the document, beside its trigger. A CSS variable you set on an element therefore reaches the popups opened inside it. Set it again in the popup's `class` where that isn't what you want.
