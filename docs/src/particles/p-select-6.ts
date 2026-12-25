import {
  selectDefaults,
  SelectGroup,
  SelectGroupLabel,
  SelectItem,
  SelectPopup,
  SelectSeparator,
  SelectTrigger,
  SelectValue
} from "#ui/select"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Select } from "effect/ui/kit"

const frontend = [
  { label: "Next.js", value: "next" },
  { label: "Vite", value: "vite" },
  { label: "Astro", value: "astro" }
]

const backend = [
  { label: "Express", value: "express" },
  { label: "NestJS", value: "nestjs" },
  { label: "Fastify", value: "fastify" },
  { label: "Django", value: "django" },
  { label: "Flask", value: "flask" },
  { label: "Rails", value: "rails" }
]

const ParticleMessage = UiSchema.TaggedEnum({
  RequestedOpenFramework: {},
  RequestedCloseFramework: {},
  PickedFramework: { framework: Schema.String }
})

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ open: Schema.Boolean, framework: Schema.NullOr(Schema.String) }),
  message: ParticleMessage
}).make({
  init: () => ({ open: false, framework: null }),
  update: {
    RequestedOpenFramework: ($) => $.evolve({ open: true }),
    RequestedCloseFramework: ($) => $.evolve({ open: false }),
    PickedFramework: ($, { framework }) => $.evolve({ framework })
  },
  view: (h, model) =>
    Select(h, {
      props: {
        ...selectDefaults,
        open: model.open,
        value: model.framework,
        items: [...frontend, ...backend],
        placeholder: "Select framework"
      },
      onEmit: {
        RequestedOpen: () => ParticleMessage.RequestedOpenFramework(),
        RequestedClose: () => ParticleMessage.RequestedCloseFramework(),
        Picked: ({ value }) => ParticleMessage.PickedFramework({ framework: String(value) }),
        Settled: () => undefined
      },
      view: (select) =>
        h.div.children(
          SelectTrigger(h, select).attr("aria-label", "Select framework").children(SelectValue(h, select)),
          SelectPopup(h, select).children(
            SelectGroup(h, select, { group: "frontend" }).children(
              SelectGroupLabel(h, select, { group: "frontend" }).children("Frontend"),
              frontend.map(({ label, value }) => SelectItem(h, select, { value }).children(label))
            ),
            SelectSeparator(h, select),
            SelectGroup(h, select, { group: "backend" }).children(
              SelectGroupLabel(h, select, { group: "backend" }).children("Backend"),
              backend.map(({ label, value }) => SelectItem(h, select, { value }).children(label))
            )
          )
        )
    })
})
