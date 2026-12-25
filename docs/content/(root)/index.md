---
title: Introduction
description: The components of coss ui, for Effect UI. Built for developers and AI.
---

**coss-effect** is a collection of beautifully designed, accessible, and composable components for your [Effect UI](https://ui.effect.website) apps. They have the look of [coss ui](https://coss.com/ui), are built on the kit in `effect/ui/kit` and styled with [Tailwind CSS](https://tailwindcss.com/). They're designed for you to copy, paste, and own.

Effect UI's kit is a set of components without a look: they hold the behaviour, and you draw the markup. We've taken them and given them coss ui's design, so they're ready to go, right out of the box.

## How It Works

The approach is simple: you should own your code. There is no package to install and no command line tool. You copy the source of a component into your project. This means:

- **No hidden layers:** You have full control over how components look and behave.
- **Endless customization:** Need to change something? Just edit the file.
- **Learn by doing:** See how components are built and adapt them to your needs.

Each component is one file, `src/ui/<name>.ts`, with the few files it imports. [Get Started](/docs/get-started) shows what to copy.

## Built on Effect UI's Kit

The kit handles the hard parts: ARIA, keyboard navigation, focus, and the placement of popups. A file of this library calls the kit's component, puts coss ui's classes on its parts, and leaves its behaviour alone.

- **State is yours.** A kit component keeps no value you care about. Whether a dialog is open is a field of your Model: you pass it in `props`, and the component's events ask you to change it.
- **Parts are builders.** A helper such as `DialogTitle(h, dialog)` returns an element of Effect UI, so you chain attributes and children on it as on any other.
- **The tag is an option.** Where a component can be drawn as another element, it takes an `element`: a `Button` drawn as an `h.a` is a link that looks like a button.

The components coss ui has and the kit doesn't, such as the sidebar and the composer, are ordinary Effect UI components.

## Primitives and Particles

These docs show two things:

- **Primitives** are the components themselves: the files you copy.
- **Particles** are the examples on each page. They combine primitives into something you'd put in an app, and the **Code** tab shows the file that is running in the preview.

## Built for Humans and AI

The components are written to be clear, readable, and predictable, so that language models can understand, reason about, and modify them. The **Copy Markdown** button on every page gives you the page with all of its code, to paste into an assistant.

## Credits

The design, the names of the components and the docs these pages are ported from are coss ui's, by the team of [coss.com](https://coss.com), under the MIT License. The components are drawn to be the same picture as the originals, and tested against them in a real browser. coss-effect isn't affiliated with coss.com or with the makers of Effect.
