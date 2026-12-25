import { Button } from "#ui/button"
import { SheetDescription, SheetHeader, SheetPanel, SheetPopup, SheetTitle, SheetTrigger } from "#ui/sheet"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Dialog } from "effect/ui/kit"

const Side = Schema.Literals(["right", "left", "top", "bottom"])

const ParticleMessage = UiSchema.TaggedEnum({
  RequestedOpenSheet: { side: Side },
  RequestedCloseSheet: {}
})

const sheets = [
  { side: "right", title: "Right", description: "Right side of the screen." },
  { side: "left", title: "Left", description: "Left side of the screen." },
  { side: "top", title: "Top", description: "Top of the screen." },
  { side: "bottom", title: "Bottom", description: "Bottom of the screen." }
] as const

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ open: Schema.NullOr(Side) }),
  message: ParticleMessage
}).make({
  init: () => ({ open: null }),
  update: {
    RequestedOpenSheet: ($, { side }) => $.evolve({ open: side }),
    RequestedCloseSheet: ($) => $.evolve({ open: null })
  },
  view: (h, model) =>
    h.div.class("flex flex-wrap gap-2").children(
      sheets.map(({ description, side, title }) =>
        Dialog(h, {
          key: side,
          props: { open: model.open === side },
          onEmit: {
            RequestedOpen: () => ParticleMessage.RequestedOpenSheet({ side }),
            RequestedClose: () => ParticleMessage.RequestedCloseSheet(),
            Settled: () => undefined
          },
          view: (sheet) =>
            h.div.children(
              Button(h, { element: SheetTrigger(h, sheet), variant: "outline" }).children(`Open ${title}`),
              SheetPopup(h, sheet, { showCloseButton: false, side })?.children(
                SheetHeader(h).children(
                  SheetTitle(h, sheet).children(title),
                  SheetDescription(h, sheet).children(description)
                ),
                SheetPanel(h, {
                  children: [
                    h.p.children(
                      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum."
                    )
                  ]
                })
              )
            )
        })
      )
    )
})
