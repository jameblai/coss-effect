import { Button } from "#ui/button"
import {
  commandDefaults,
  CommandDialogPopup,
  CommandDialogTrigger,
  CommandEmpty,
  CommandFooter,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandList,
  CommandPanel
} from "#ui/command"
import { Kbd, KbdGroup } from "#ui/kbd"
import { Option, Schema } from "effect"
import { Command, Router, UiSchema } from "effect/ui"
import { Html, HtmlSubscription } from "effect/ui/html"
import { Autocomplete, Dialog, makeAutocompleteFilter } from "effect/ui/kit"
import { ArrowTurnBackwardIcon, Atom01Icon, BookOpen02Icon, Search01Icon } from "../lib/icons.ts"
import { groups } from "../lib/pages.ts"
import { PreloadPage } from "../lib/preload.ts"
import { AppRoute } from "../routes.ts"

const CommandMenuMessage = UiSchema.TaggedEnum({
  RequestedOpenMenu: {},
  RequestedCloseMenu: {},
  HighlightedItem: { value: Schema.String },
  UpdatedQuery: { query: Schema.String },
  PickedPage: { title: Schema.String }
})

const items = [
  { group: "Pages", label: "Docs", value: "/docs" },
  ...groups.flatMap(({ pages, title }) =>
    // The introduction is the page "Docs" leads to: a value of its own tells the two apart.
    pages.map((page) => ({ group: title, label: page.title, value: `${title} ${page.path}` }))
  )
]

const pathOf = (value: string) => value.slice(value.indexOf("/"))

const routeOf = (title: string) =>
  Option.fromNullishOr(items.find((item) => item.label === title)).pipe(
    Option.flatMap((item) => AppRoute.parse(pathOf(item.value)))
  )

const filter = makeAutocompleteFilter()

/** The search: a palette of every page, opened by its button, by Cmd+K or Ctrl+K, and by `/`. */
export const CommandMenu = Html.component({
  name: "CommandMenu",
  model: Schema.Struct({ isMac: Schema.Boolean, open: Schema.Boolean, query: Schema.String }),
  message: CommandMenuMessage
}).make({
  init: () => ({
    isMac: typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform),
    open: false,
    query: ""
  }),
  update: {
    RequestedOpenMenu: ($) => $.evolve({ open: true, query: "" }),
    RequestedCloseMenu: ($) => $.evolve({ open: false }),
    HighlightedItem: ($, { value }) => $.set($.model).run(PreloadPage.make({ path: pathOf(value) })),
    UpdatedQuery: ($, { query }) => {
      // The palette highlights the first match as the reader types, and only reports a highlight they move.
      const first = items.find(({ label }) => filter.contains(label, query))
      const updated = $.evolve({ query })
      return first === undefined ? updated : updated.run(PreloadPage.make({ path: pathOf(first.value) }))
    },
    PickedPage: ($, { title }) =>
      Option.match(routeOf(title), {
        onNone: () => $.model,
        onSome: (route) => $.evolve({ open: false }).run(Router.push(AppRoute, route).pipe(Command.asNoop))
      })
  },
  subscriptions: () => [
    HtmlSubscription.shortcuts([
      { key: "k", message: CommandMenuMessage.RequestedOpenMenu(), mod: true },
      { key: "/", message: CommandMenuMessage.RequestedOpenMenu() }
    ])
  ],
  view: (h, model) =>
    Dialog(h, {
      props: { open: model.open },
      onEmit: {
        RequestedClose: () => CommandMenuMessage.RequestedCloseMenu(),
        RequestedOpen: () => CommandMenuMessage.RequestedOpenMenu(),
        Settled: () => undefined
      },
      view: (dialog) =>
        h.div.class("contents").children(
          // The button is hidden on a narrow screen, and the palette is not.
          h.div.class("mx-2 hidden w-full flex-1 md:flex md:w-auto md:flex-none").children(
            Button(h, {
              element: CommandDialogTrigger(h, dialog).attr("aria-label", "Search documentation"),
              variant: "outline"
            }).children(
              Search01Icon(h),
              KbdGroup(h, { class: "gap-1" }).children(
                Kbd(h).children(model.isMac ? "⌘" : "Ctrl"),
                Kbd(h, { class: "aspect-square" }).children("K")
              )
            )
          ),
          // The list lives in the popup, so each opening starts from its first page.
          CommandDialogPopup(h, dialog)?.attr("aria-label", "Search documentation").children(
            Autocomplete(h, {
              props: { ...commandDefaults, items, value: model.query },
              onEmit: {
                Highlighted: ({ value }) => value === null ? undefined : CommandMenuMessage.HighlightedItem({ value }),
                RequestedClose: () => undefined,
                RequestedOpen: () => undefined,
                Settled: () => undefined,
                Updated: ({ reason, value }) =>
                  reason === "item-press"
                    ? CommandMenuMessage.PickedPage({ title: value })
                    : CommandMenuMessage.UpdatedQuery({ query: value })
              },
              view: (command) =>
                h.div.class("contents").children(
                  CommandInput(h, command).attr("placeholder", "Search documentation…"),
                  CommandPanel(h).children(
                    CommandEmpty(h, command).children("No results found."),
                    CommandList(h, command, {
                      children: command.groups.map((group) =>
                        CommandGroup(h, command, { group: group.key! }).children(
                          CommandGroupLabel(h, command, { group: group.key! }).children(group.key),
                          group.items.map((item) =>
                            CommandItem(h, command, { class: "flex w-full items-center", value: item.value }).children(
                              (item.value.includes("/components/") ? Atom01Icon : BookOpen02Icon)(h, {
                                class: "mr-2 h-4 w-4 opacity-80"
                              }),
                              h.span.class("flex-1").children(item.label)
                            )
                          )
                        )
                      )
                    })
                  ),
                  CommandFooter(h).children(
                    h.div.class("flex items-center gap-2").children(
                      h.span.class("whitespace-nowrap").children("Go to Page"),
                      Kbd(h).children(ArrowTurnBackwardIcon(h))
                    )
                  )
                )
            })
          )
        )
    })
})
