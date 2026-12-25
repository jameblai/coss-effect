// #region import
import { Button } from "#ui/button"
import {
  commandDefaults,
  CommandDialogPopup,
  CommandDialogTrigger,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator
} from "#ui/command"
import { Autocomplete, Dialog } from "effect/ui/kit"
// #endregion
import type { CommandParts } from "#ui/command"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html, HtmlSubscription } from "effect/ui/html"

const Message = UiSchema.TaggedEnum({
  RequestedOpenPalette: {},
  RequestedClosePalette: {},
  UpdatedQuery: { query: Schema.String },
  PickedCommand: { label: Schema.String }
})

// #region items
const items = [
  { value: "linear", label: "Linear" },
  { value: "figma", label: "Figma" },
  { value: "slack", label: "Slack" }
]
// #endregion

export const Usage = Html.component({
  name: "Usage",
  model: Schema.Struct({ open: Schema.Boolean, query: Schema.String, picked: Schema.String }),
  message: Message
}).make({
  init: () => ({ open: false, query: "", picked: "" }),
  // #region update
  update: {
    RequestedOpenPalette: ($) => $.evolve({ open: true, query: "" }),
    RequestedClosePalette: ($) => $.evolve({ open: false }),
    UpdatedQuery: ($, { query }) => $.evolve({ query }),
    PickedCommand: ($, { label }) => $.evolve({ open: false, picked: label })
  },
  // #endregion
  view: (h, model) =>
    // #region usage
    Dialog(h, {
      props: { open: model.open },
      onEmit: {
        RequestedOpen: () => Message.RequestedOpenPalette(),
        RequestedClose: () => Message.RequestedClosePalette(),
        Settled: () => undefined
      },
      view: (dialog) =>
        h.div.children(
          Button(h, { element: CommandDialogTrigger(h, dialog), variant: "outline" }).children("Open Command Palette"),
          CommandDialogPopup(h, dialog)?.attr("aria-label", "Command palette").children(
            Autocomplete(h, {
              props: { ...commandDefaults, items, value: model.query },
              onEmit: {
                Updated: ({ reason, value }) =>
                  reason === "item-press"
                    ? Message.PickedCommand({ label: value })
                    : Message.UpdatedQuery({ query: value }),
                RequestedOpen: () => undefined,
                RequestedClose: () => undefined,
                Highlighted: () => undefined,
                Settled: () => undefined
              },
              view: (command) =>
                h.div.class("contents").children(
                  CommandInput(h, command).attr("placeholder", "Search..."),
                  CommandEmpty(h, command).children("No results found."),
                  CommandList(h, command, {
                    children: command.items.map(({ label, value }) =>
                      CommandItem(h, command, { value }).children(label)
                    )
                  })
                )
            })
          )
        )
    })
  // #endregion
})

const ShortcutMessage = UiSchema.TaggedEnum({ PressedPaletteShortcut: {} })

export const Shortcut = Html.component({
  name: "Shortcut",
  model: Schema.Struct({ open: Schema.Boolean, query: Schema.String }),
  message: ShortcutMessage
}).make({
  init: () => ({ open: false, query: "" }),
  update: {
    // #region shortcut-update
    PressedPaletteShortcut: ($) => $.evolve($.model.open ? { open: false } : { open: true, query: "" })
    // #endregion
  },
  // #region shortcut
  subscriptions: () => [
    HtmlSubscription.shortcuts([
      {
        key: "k",
        mod: true,
        message: ShortcutMessage.PressedPaletteShortcut(),
        whileModal: true,
        whileTyping: true
      }
    ])
  ],
  // #endregion
  view: (h) => h.div
})

// #region grouped-items
const groupedItems = [
  { group: "Suggestions", value: "linear", label: "Linear" },
  { group: "Suggestions", value: "figma", label: "Figma" },
  { group: "Commands", value: "clipboard", label: "Clipboard History" },
  { group: "Commands", value: "settings", label: "System Preferences" }
]
// #endregion

export const groupedList = <Msg>(h: Html.H<Msg>, command: CommandParts) =>
  // #region grouped-list
  CommandList(h, command, {
    children: command.groups.flatMap(({ items, key = "" }) => [
      CommandGroup(h, command, { group: key }).children(
        CommandGroupLabel(h, command, { group: key }).children(key),
        items.map(({ label, value }) => CommandItem(h, command, { value }).children(label))
      ),
      CommandSeparator(h, command)
    ])
  })
// #endregion

const StandaloneMessage = UiSchema.TaggedEnum({
  UpdatedQuery: { query: Schema.String },
  PickedCommand: { label: Schema.String }
})

export const Standalone = Html.component({
  name: "Standalone",
  model: Schema.Struct({ query: Schema.String }),
  message: StandaloneMessage
}).make({
  init: () => ({ query: "" }),
  update: {
    UpdatedQuery: ($, { query }) => $.evolve({ query }),
    PickedCommand: ($) => $.evolve({ query: "" })
  },
  view: (h, model) =>
    // #region standalone
    Autocomplete(h, {
      props: { ...commandDefaults, items, value: model.query },
      onEmit: {
        Updated: ({ reason, value }) =>
          reason === "item-press"
            ? StandaloneMessage.PickedCommand({ label: value })
            : StandaloneMessage.UpdatedQuery({ query: value }),
        RequestedOpen: () => undefined,
        RequestedClose: () => undefined,
        Highlighted: () => undefined,
        Settled: () => undefined
      },
      view: (command) =>
        h.div.children(
          CommandInput(h, command).attr("placeholder", "Type a command..."),
          CommandEmpty(h, command).children("No results found."),
          CommandList(h, command, {
            children: command.items.map(({ label, value }) => CommandItem(h, command, { value }).children(label))
          })
        )
    })
  // #endregion
})

/** Its `items` are the grouped ones. */
export const groupedProps = { ...commandDefaults, items: groupedItems, value: "" }
