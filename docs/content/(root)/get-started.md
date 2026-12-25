---
title: Get Started
description: A quick guide to adding your first component.
---

This guide provides the essentials for adding **coss-effect** components to your Effect UI application, and ends with a small app that runs.

## Prerequisites

The components need [Effect](https://effect.website) 4.2 or newer, which holds Effect UI, and [Tailwind CSS v4](https://tailwindcss.com). The guide uses [Vite](https://vite.dev) and TypeScript. In a new project, install them first:

```bash
npm install -D vite typescript tailwindcss @tailwindcss/vite
```

You copy the components out of the coss-effect repository. Keep a copy of it beside your project, in a folder named `coss-effect`: the commands in these docs expect it there.

## Set Up Your Project

### Install the dependencies

Every component needs these two packages, and none needs another:

```bash
npm install effect tailwind-merge
```

### Copy the shared files and the theme

`src/lib` holds what the components share, and `src/styles/globals.css` holds the theme. Run this in the root of your project:

```bash
mkdir -p src/lib src/ui src/styles
cp ../coss-effect/src/lib/{cn,element,icons,popup}.ts src/lib/
cp ../coss-effect/src/styles/globals.css src/styles/
```

The folder has two more files, `composer-document.ts` and `composer-editor.ts`, which only the composer needs.

### Add the import aliases

The files import each other as `#ui/<name>` and `#lib/<name>`. Name the two folders in your `package.json`: add these lines to what is already there. Vite and TypeScript both read them:

```json title="package.json"
{
  "type": "module",
  "imports": {
    "#ui/*": "./src/ui/*.ts",
    "#lib/*": "./src/lib/*.ts"
  }
}
```

### Set up TypeScript

```json title="tsconfig.json"
{
  "compilerOptions": {
    "target": "ES2023",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "lib": ["ES2023", "DOM", "DOM.Iterable"],
    "types": ["vite/client"],
    "strict": true,
    "skipLibCheck": true,
    "noEmit": true
  },
  "include": ["src"]
}
```

### Set up Vite and Tailwind CSS

::Snippet{name="get-started/vite.config" title="vite.config.ts"}

Your stylesheet imports Tailwind CSS, then the theme. The theme leaves the fonts to you: `--font-sans` and `--font-mono` are yours to set, as is the font of the titles: see [Font Variables](/docs/styling#font-variables).

```css title="src/app.css"
@import "tailwindcss";
@import "./styles/globals.css";

:root {
  --font-sans: ui-sans-serif, system-ui, sans-serif;
  --font-mono: ui-monospace, monospace;
}
```

Tailwind CSS finds the classes of every file in your project on its own. When the components live somewhere it doesn't look, such as another package of a monorepo, point it there:

```css title="src/app.css"
@source "../../ui/src";
```

### Set up the page

Give `<body>` the theme's background and text colour. For the dark theme, put the class `dark` on `<html>`.

```html title="index.html"
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>My app</title>
  </head>
  <body class="bg-background font-sans text-foreground antialiased">
    <div id="app"></div>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
```

## Adding Components

Find a component in the list beside this page, which the [Introduction](/docs) begins. Its page has an **Installation** section with two tabs. **Command** copies the component and every file it imports, and keeps the files you already have. **Manual** lists the same files, for you to copy by hand.

This copies the button and the spinner it draws while it loads:

::CopyCommand{name="button"}

### Your first app

::Snippet{name="get-started/main" title="src/main.ts"}

Start it with `npx vite`, and check its types with `npx tsc`. You should see the button, and the count under it go up as you press it.

A component that is a plain element, like the button, is a function you call with your view's `h`. One with behaviour, like a dialog, is two things: the kit's component, which you call with its state, and this library's helpers, which draw its parts. Each page shows how to call its own.

## Styling

Components are styled with coss ui's design tokens, which are CSS variables with the names of shadcn/ui's, and a few more for finer control:

- `--destructive-foreground`: Used for destructive-outline buttons, destructive menu items, badges, and field errors
- `--info` and `--info-foreground`: Commonly used for info-colored badges, toast types, and alerts
- `--success` and `--success-foreground`: Used for success-colored badges, toast types, and alerts
- `--warning` and `--warning-foreground`: Used for warning-colored badges, toast types, and alerts

They're all in the `globals.css` you copied, light and dark. The [Styling](/docs/styling) guide shows the file and how to change it.

## Shared Files

The files of `src/lib` that the components import. The command above copied them. They're here for when you copy by hand.

::ComponentSource{file="src/lib/cn.ts"}

::ComponentSource{file="src/lib/element.ts"}

::ComponentSource{file="src/lib/icons.ts"}

::ComponentSource{file="src/lib/popup.ts"}

## Working with LLMs

Each component is one file that reads from top to bottom, with a comment on each part that says how to call it. To give a page of these docs to an assistant, use the **Copy Markdown** button under its title: it copies the text with all of the code, the examples included.
