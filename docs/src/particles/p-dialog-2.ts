import { Button } from "#ui/button"
import { DialogClose, DialogDescription, DialogFooter, DialogHeader, DialogPopup, DialogTitle } from "#ui/dialog"
import { menuDefaults, MenuItem, MenuPopup, MenuTrigger } from "#ui/menu"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Dialog, Menu } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({
  RequestedOpenMenu: {},
  RequestedCloseMenu: {},
  PickedMenu: {},
  RequestedCloseDialog: {}
})

const items = [{ value: "dialog", label: "Open dialog" }]

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ menuOpen: Schema.Boolean, dialogOpen: Schema.Boolean }),
  message: ParticleMessage
}).make({
  init: () => ({ menuOpen: false, dialogOpen: false }),
  update: {
    RequestedOpenMenu: ($) => $.evolve({ menuOpen: true }),
    RequestedCloseMenu: ($) => $.evolve({ menuOpen: false }),
    PickedMenu: ($) => $.evolve({ dialogOpen: true }),
    RequestedCloseDialog: ($) => $.evolve({ dialogOpen: false })
  },
  view: (h, model) =>
    h.div.children(
      Menu(h, {
        props: { ...menuDefaults, align: "start", items, open: model.menuOpen },
        onEmit: {
          RequestedOpen: () => ParticleMessage.RequestedOpenMenu(),
          RequestedClose: () => ParticleMessage.RequestedCloseMenu(),
          Picked: () => ParticleMessage.PickedMenu(),
          Highlighted: () => undefined,
          RequestedQuery: () => undefined,
          Settled: () => undefined
        },
        view: (menu) =>
          h.div.children(
            Button(h, { element: MenuTrigger(h, menu), variant: "outline" }).children("Open menu"),
            MenuPopup(h, menu).children(
              items.map(({ label, value }) => MenuItem(h, menu, { value }).children(label))
            )
          )
      }),
      Dialog(h, {
        props: { open: model.dialogOpen },
        onEmit: {
          RequestedOpen: () => undefined,
          RequestedClose: () => ParticleMessage.RequestedCloseDialog(),
          Settled: () => undefined
        },
        view: (dialog) =>
          h.div.children(
            DialogPopup(h, dialog)?.children(
              DialogHeader(h).children(
                DialogTitle(h, dialog).children("Settings"),
                DialogDescription(h, dialog).children("Change your preferences")
              ),
              DialogFooter(h).children(
                Button(h, { element: DialogClose(h, dialog), variant: "ghost" }).children("Close")
              )
            )
          )
      })
    )
})
