import { Icon } from "#lib/icons"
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
  CommandPanel,
  CommandSeparator,
  CommandShortcut
} from "#ui/command"
import { Kbd, KbdGroup } from "#ui/kbd"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html, HtmlSubscription } from "effect/ui/html"
import { Autocomplete, Dialog } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({
  RequestedOpenPalette: {},
  RequestedClosePalette: {},
  PressedPaletteShortcut: {},
  UpdatedQuery: { query: Schema.String },
  PickedCommand: {}
})

const items = [
  { group: "Suggestions", label: "Linear", value: "linear" },
  { group: "Suggestions", label: "Figma", value: "figma" },
  { group: "Suggestions", label: "Slack", value: "slack" },
  { group: "Suggestions", label: "YouTube", value: "youtube" },
  { group: "Suggestions", label: "Raycast", value: "raycast" },
  { group: "Commands", label: "Clipboard History", value: "clipboard-history" },
  { group: "Commands", label: "Import Extension", value: "import-extension" },
  { group: "Commands", label: "Create Snippet", value: "create-snippet" },
  { group: "Commands", label: "System Preferences", value: "system-preferences" },
  { group: "Commands", label: "Window Management", value: "window-management" }
]

const shortcuts = new Map([
  ["linear", "⌘L"],
  ["figma", "⌘F"],
  ["slack", "⌘S"],
  ["youtube", "⌘Y"],
  ["raycast", "⌘R"],
  ["clipboard-history", "⌘⇧C"],
  ["import-extension", "⌘I"],
  ["create-snippet", "⌘N"],
  ["system-preferences", "⌘,"],
  ["window-management", "⌘⇧W"]
])

const ArrowUpIcon = <Msg>(h: Html.H<Msg>) =>
  Icon(h, "arrow-up", [["path", { d: "m5 12 7-7 7 7" }], ["path", { d: "M12 19V5" }]])

const ArrowDownIcon = <Msg>(h: Html.H<Msg>) =>
  Icon(h, "arrow-down", [["path", { d: "M12 5v14" }], ["path", { d: "m19 12-7 7-7-7" }]])

const CornerDownLeftIcon = <Msg>(h: Html.H<Msg>) =>
  Icon(h, "corner-down-left", [["path", { d: "M20 4v7a4 4 0 0 1-4 4H4" }], ["path", { d: "m9 10-5 5 5 5" }]])

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ open: Schema.Boolean, query: Schema.String }),
  message: ParticleMessage
}).make({
  init: () => ({ open: false, query: "" }),
  update: {
    RequestedOpenPalette: ($) => $.evolve({ open: true, query: "" }),
    RequestedClosePalette: ($) => $.evolve({ open: false }),
    PressedPaletteShortcut: ($) => $.evolve($.model.open ? { open: false } : { open: true, query: "" }),
    UpdatedQuery: ($, { query }) => $.evolve({ query }),
    PickedCommand: ($) => $.evolve({ open: false })
  },
  subscriptions: () => [
    HtmlSubscription.shortcuts([
      {
        key: "j",
        mod: true,
        message: ParticleMessage.PressedPaletteShortcut(),
        // It closes the palette too, which is a modal with the focus in its input.
        whileModal: true,
        whileTyping: true
      }
    ])
  ],
  view: (h, model) =>
    Dialog(h, {
      props: { open: model.open },
      onEmit: {
        RequestedOpen: () => ParticleMessage.RequestedOpenPalette(),
        RequestedClose: () => ParticleMessage.RequestedClosePalette(),
        Settled: () => undefined
      },
      view: (dialog) =>
        h.div.children(
          Button(h, { element: CommandDialogTrigger(h, dialog), variant: "outline" }).children(
            "Open Command Palette",
            KbdGroup(h).children(Kbd(h).children("⌘"), Kbd(h).children("J"))
          ),
          CommandDialogPopup(h, dialog)?.attr("aria-label", "Command palette").children(
            Autocomplete(h, {
              props: { ...commandDefaults, items, value: model.query },
              onEmit: {
                RequestedOpen: () => undefined,
                RequestedClose: () => undefined,
                Updated: ({ reason, value }) =>
                  reason === "item-press"
                    ? ParticleMessage.PickedCommand()
                    : ParticleMessage.UpdatedQuery({ query: value }),
                Highlighted: () => undefined,
                Settled: () => undefined
              },
              view: (command) =>
                // Without a box, so the input, the panel and the footer are laid out by the popup.
                h.div.class("contents").children(
                  CommandInput(h, command).attr("placeholder", "Search for apps and commands..."),
                  CommandPanel(h).children(
                    CommandEmpty(h, command).children("No results found."),
                    CommandList(h, command, {
                      children: command.groups.flatMap(({ items, key = "" }) => [
                        CommandGroup(h, command, { group: key }).children(
                          CommandGroupLabel(h, command, { group: key }).children(key),
                          items.map(({ label, value }) =>
                            CommandItem(h, command, { value }).children(
                              h.span.class("flex-1").children(label),
                              CommandShortcut(h).children(shortcuts.get(value))
                            )
                          )
                        ),
                        CommandSeparator(h, command)
                      ])
                    })
                  ),
                  CommandFooter(h).children(
                    h.div.class("flex items-center gap-4").children(
                      h.div.class("flex items-center gap-2").children(
                        KbdGroup(h).children(
                          Kbd(h).children(ArrowUpIcon(h)),
                          Kbd(h).children(ArrowDownIcon(h))
                        ),
                        h.span.children("Navigate")
                      ),
                      h.div.class("flex items-center gap-2").children(
                        Kbd(h).children(CornerDownLeftIcon(h)),
                        h.span.children("Open")
                      )
                    ),
                    h.div.class("flex items-center gap-2").children(
                      Kbd(h).children("Esc"),
                      h.span.children("Close")
                    )
                  )
                )
            })
          )
        )
    })
})
