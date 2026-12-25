# coss-effect

A [coss ui](https://coss.com/ui) component library for [Effect UI](https://ui.effect.website/), built on [`effect/ui/kit`](https://github.com/Effect-TS/effect/tree/main/packages/effect/src/ui/kit).

## Setup

In a project with `strict` TypeScript and [Tailwind CSS 4](https://tailwindcss.com/docs/installation/using-vite):

1. Run `pnpm add effect@^4.2.2 tailwind-merge`. The kit is part of `effect`.
2. Copy `src/lib`, `src/styles/globals.css` and the components you want from `src/ui`, with the ones they import from `#ui/`. The two `composer-*.ts` files are only for the Composer.
3. Add the import aliases to `package.json`, or replace `#lib/` and `#ui/` in the files with your own. TypeScript needs `"moduleResolution": "bundler"` and the `ES2023` and `DOM` libs.

   ```json
   "imports": { "#lib/*": "./src/lib/*.ts", "#ui/*": "./src/ui/*.ts" }
   ```

4. Import the theme after Tailwind. `@source` is only for components outside the folders Tailwind scans by itself, with a path from the stylesheet.

   ```css
   @import "tailwindcss";
   @import "./globals.css";
   @source "../ui";
   ```

5. Give the page the theme's colours, `<body class="bg-background text-foreground">`. The class `dark` on `<html>` turns on the dark theme.

The components that open, close or select come from `effect/ui/kit`, and the files here draw their parts:

```ts
import { Button } from "#ui/button"
import { DialogHeader, DialogPopup, DialogTitle, DialogTrigger } from "#ui/dialog"
import { Effect, Layer, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { BrowserHost, Html } from "effect/ui/html"
import { Dialog } from "effect/ui/kit"

const Message = UiSchema.TaggedEnum({ RequestedHelp: { open: Schema.Boolean } })

const App = Html.component({ name: "App", model: Schema.Struct({ help: Schema.Boolean }), message: Message }).make({
  init: () => ({ help: false }),
  update: { RequestedHelp: ($, { open }) => $.evolve({ help: open }) },
  view: (h, model) =>
    Dialog(h, {
      props: { open: model.help },
      onEmit: {
        RequestedOpen: () => Message.RequestedHelp({ open: true }),
        RequestedClose: () => Message.RequestedHelp({ open: false }),
        Settled: () => undefined
      },
      view: (dialog) =>
        h.div.children(
          Button(h, { element: DialogTrigger(h, dialog), variant: "outline" }).children("Help"),
          DialogPopup(h, dialog)?.children(DialogHeader(h).children(DialogTitle(h, dialog).children("Help")))
        )
    })
})

Layer.launch(BrowserHost.mount(App, {}, document.getElementById("app")!)).pipe(Effect.runFork)
```

## Components

- [Accordion](src/ui/accordion.ts)
- [Alert](src/ui/alert.ts)
- [Alert Dialog](src/ui/alert-dialog.ts)
- [Autocomplete](src/ui/autocomplete.ts)
- [Avatar](src/ui/avatar.ts)
- [Badge](src/ui/badge.ts)
- [Breadcrumb](src/ui/breadcrumb.ts)
- [Button](src/ui/button.ts)
- [Calendar](src/ui/calendar.ts)
- [Card](src/ui/card.ts)
- [Checkbox](src/ui/checkbox.ts)
- [Checkbox Group](src/ui/checkbox-group.ts)
- [Collapsible](src/ui/collapsible.ts)
- [Combobox](src/ui/combobox.ts)
- [Command](src/ui/command.ts)
- [Composer](src/ui/composer.ts)
- [Context Menu](src/ui/context-menu.ts)
- [Dialog](src/ui/dialog.ts)
- [Drawer](src/ui/drawer.ts)
- [Empty](src/ui/empty.ts)
- [Field](src/ui/field.ts)
- [Fieldset](src/ui/fieldset.ts)
- [Form](src/ui/form.ts)
- [Frame](src/ui/frame.ts)
- [Group](src/ui/group.ts)
- [Input](src/ui/input.ts)
- [Input Group](src/ui/input-group.ts)
- [Kbd](src/ui/kbd.ts)
- [Label](src/ui/label.ts)
- [Menu](src/ui/menu.ts)
- [Meter](src/ui/meter.ts)
- [Number Field](src/ui/number-field.ts)
- [OTP Field](src/ui/otp-field.ts)
- [Pagination](src/ui/pagination.ts)
- [Popover](src/ui/popover.ts)
- [Preview Card](src/ui/preview-card.ts)
- [Progress](src/ui/progress.ts)
- [Radio Group](src/ui/radio-group.ts)
- [Scroll Area](src/ui/scroll-area.ts)
- [Segmented Control](src/ui/segmented-control.ts)
- [Select](src/ui/select.ts)
- [Separator](src/ui/separator.ts)
- [Sheet](src/ui/sheet.ts)
- [Sidebar](src/ui/sidebar.ts)
- [Skeleton](src/ui/skeleton.ts)
- [Slider](src/ui/slider.ts)
- [Spinner](src/ui/spinner.ts)
- [Switch](src/ui/switch.ts)
- [Table](src/ui/table.ts)
- [Tabs](src/ui/tabs.ts)
- [Textarea](src/ui/textarea.ts)
- [Toast](src/ui/toast.ts)
- [Toggle](src/ui/toggle.ts)
- [Toggle Group](src/ui/toggle-group.ts)
- [Toolbar](src/ui/toolbar.ts)
- [Tooltip](src/ui/tooltip.ts)
