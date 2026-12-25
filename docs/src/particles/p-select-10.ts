import { selectDefaults, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "#ui/select"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Select } from "effect/ui/kit"

const frameworks = [
  { description: "npx create-next-app", label: "Next.js", value: "next" },
  { description: "npm create vite@latest", label: "Vite", value: "vite" },
  { description: "npm create astro@latest", label: "Astro", value: "astro" },
  { description: "npx create-remix", label: "Remix", value: "remix" }
]

const content = <Msg>(h: Html.H<Msg>, { description, label }: (typeof frameworks)[number]) =>
  h.span.class("flex flex-col").children(
    h.span.class("truncate").children(label),
    h.span.class("truncate text-muted-foreground text-xs").children(description)
  )

const ParticleMessage = UiSchema.TaggedEnum({
  RequestedOpenFramework: {},
  RequestedCloseFramework: {},
  PickedFramework: { framework: Schema.String }
})

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ open: Schema.Boolean, framework: Schema.String }),
  message: ParticleMessage
}).make({
  init: () => ({ open: false, framework: "next" }),
  update: {
    RequestedOpenFramework: ($) => $.evolve({ open: true }),
    RequestedCloseFramework: ($) => $.evolve({ open: false }),
    PickedFramework: ($, { framework }) => $.evolve({ framework })
  },
  view: (h, model) =>
    Select(h, {
      props: { ...selectDefaults, open: model.open, value: model.framework, items: frameworks },
      onEmit: {
        RequestedOpen: () => ParticleMessage.RequestedOpenFramework(),
        RequestedClose: () => ParticleMessage.RequestedCloseFramework(),
        Picked: ({ value }) => ParticleMessage.PickedFramework({ framework: String(value) }),
        Settled: () => undefined
      },
      view: (select) =>
        h.div.children(
          SelectTrigger(h, select, { class: "py-1" }).attr("aria-label", "Select framework with command").children(
            SelectValue(h, select).children(
              frameworks.filter(({ value }) => value === model.framework).map((item) => content(h, item))
            )
          ),
          SelectPopup(h, select).children(
            frameworks.map((item) => SelectItem(h, select, { value: item.value }).children(content(h, item)))
          )
        )
    })
})
