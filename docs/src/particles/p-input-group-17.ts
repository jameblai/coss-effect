import { Icon, PlusIcon } from "#lib/icons"
import { Button } from "#ui/button"
import { InputGroup, InputGroupAddon, InputGroupText, InputGroupTextarea } from "#ui/input-group"
import { menuDefaults, MenuItem, MenuPopup, MenuTrigger } from "#ui/menu"
import { tooltipDefaults, TooltipPopup, TooltipTrigger } from "#ui/tooltip"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Menu, Tooltip } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({
  RequestedOpenMenu: {},
  RequestedCloseMenu: {},
  RequestedOpenAddTooltip: {},
  RequestedCloseAddTooltip: {},
  RequestedOpenSendTooltip: {},
  RequestedCloseSendTooltip: {}
})

const items = [
  { value: "add", label: "Add photos & files" },
  { value: "image", label: "Create image" },
  { value: "thinking", label: "Thinking" },
  { value: "research", label: "Deep research" }
]

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ menuOpen: Schema.Boolean, addTooltipOpen: Schema.Boolean, sendTooltipOpen: Schema.Boolean }),
  message: ParticleMessage
}).make({
  init: () => ({ menuOpen: false, addTooltipOpen: false, sendTooltipOpen: false }),
  update: {
    RequestedOpenMenu: ($) => $.evolve({ menuOpen: true }),
    RequestedCloseMenu: ($) => $.evolve({ menuOpen: false }),
    RequestedOpenAddTooltip: ($) => $.evolve({ addTooltipOpen: true }),
    RequestedCloseAddTooltip: ($) => $.evolve({ addTooltipOpen: false }),
    RequestedOpenSendTooltip: ($) => $.evolve({ sendTooltipOpen: true }),
    RequestedCloseSendTooltip: ($) => $.evolve({ sendTooltipOpen: false })
  },
  view: (h, model) =>
    InputGroup(h).children(
      InputGroupTextarea(h).attrs({ "aria-label": "Message", placeholder: "Ask, Search or Chat…" }),
      InputGroupAddon(h, { align: "block-end" }).children(
        Tooltip(h, {
          key: "add",
          props: { ...tooltipDefaults, open: model.addTooltipOpen },
          onEmit: {
            RequestedOpen: () => ParticleMessage.RequestedOpenAddTooltip(),
            RequestedClose: () => ParticleMessage.RequestedCloseAddTooltip()
          },
          view: (tooltip) =>
            Menu(h, {
              props: { ...menuDefaults, align: "start", items, open: model.menuOpen },
              onEmit: {
                RequestedOpen: () => ParticleMessage.RequestedOpenMenu(),
                RequestedClose: () => ParticleMessage.RequestedCloseMenu(),
                Picked: () => undefined,
                Highlighted: () => undefined,
                RequestedQuery: () => undefined,
                Settled: () => undefined
              },
              view: (menu) =>
                h.div.class("contents").children(
                  Button(h, {
                    class: "rounded-full",
                    element: MenuTrigger(h, menu, { element: TooltipTrigger(h, tooltip) }),
                    size: "icon-sm",
                    variant: "ghost"
                  })
                    .attr("aria-label", "Add files")
                    .children(PlusIcon(h)),
                  TooltipPopup(h, tooltip).children("Add files and more"),
                  MenuPopup(h, menu).children(
                    items.map(({ label, value }) => MenuItem(h, menu, { value }).children(label))
                  )
                )
            })
        }),
        InputGroupText(h, { class: "ml-auto" }).children("78% used"),
        Tooltip(h, {
          key: "send",
          props: { ...tooltipDefaults, open: model.sendTooltipOpen },
          onEmit: {
            RequestedOpen: () => ParticleMessage.RequestedOpenSendTooltip(),
            RequestedClose: () => ParticleMessage.RequestedCloseSendTooltip()
          },
          view: (tooltip) =>
            h.div.class("contents").children(
              Button(h, { class: "rounded-full", element: TooltipTrigger(h, tooltip), size: "icon-sm" })
                .attr("aria-label", "Send")
                .children(
                  Icon(h, "arrow-up", [
                    ["path", { d: "m5 12 7-7 7 7" }],
                    ["path", { d: "M12 19V5" }]
                  ])
                ),
              TooltipPopup(h, tooltip).children("Send")
            )
        })
      )
    )
})
