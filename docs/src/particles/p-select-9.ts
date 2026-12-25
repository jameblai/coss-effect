import { Icon } from "#lib/icons"
import { selectDefaults, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "#ui/select"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Select } from "effect/ui/kit"

const LayersIcon = <Msg>(h: Html.H<Msg>) =>
  Icon(h, "layers", [
    ["path", {
      d: "M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"
    }],
    ["path", { d: "M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12" }],
    ["path", { d: "M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17" }]
  ])

const ZapIcon = <Msg>(h: Html.H<Msg>) =>
  Icon(h, "zap", [
    ["path", {
      d: "M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"
    }]
  ])

const GlobeIcon = <Msg>(h: Html.H<Msg>) =>
  Icon(h, "globe", [
    ["circle", { cx: "12", cy: "12", r: "10" }],
    ["path", { d: "M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" }],
    ["path", { d: "M2 12h20" }]
  ])

const CodeIcon = <Msg>(h: Html.H<Msg>) =>
  Icon(h, "code-xml", [
    ["path", { d: "m18 16 4-4-4-4" }],
    ["path", { d: "m6 8-4 4 4 4" }],
    ["path", { d: "m14.5 4-5 16" }]
  ])

const categories = [
  { icon: LayersIcon, label: "Components", value: "components" },
  { icon: ZapIcon, label: "Performance", value: "performance" },
  { icon: GlobeIcon, label: "Network", value: "network" },
  { icon: CodeIcon, label: "Development", value: "development" }
]

const content = <Msg>(h: Html.H<Msg>, { icon, label }: (typeof categories)[number]) =>
  h.span.class("flex items-center gap-2").children(icon(h), h.span.class("truncate").children(label))

const ParticleMessage = UiSchema.TaggedEnum({
  RequestedOpenCategory: {},
  RequestedCloseCategory: {},
  PickedCategory: { category: Schema.String }
})

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ open: Schema.Boolean, category: Schema.String }),
  message: ParticleMessage
}).make({
  init: () => ({ open: false, category: "components" }),
  update: {
    RequestedOpenCategory: ($) => $.evolve({ open: true }),
    RequestedCloseCategory: ($) => $.evolve({ open: false }),
    PickedCategory: ($, { category }) => $.evolve({ category })
  },
  view: (h, model) =>
    Select(h, {
      props: { ...selectDefaults, open: model.open, value: model.category, items: categories },
      onEmit: {
        RequestedOpen: () => ParticleMessage.RequestedOpenCategory(),
        RequestedClose: () => ParticleMessage.RequestedCloseCategory(),
        Picked: ({ value }) => ParticleMessage.PickedCategory({ category: String(value) }),
        Settled: () => undefined
      },
      view: (select) =>
        h.div.children(
          SelectTrigger(h, select).attr("aria-label", "Select category").children(
            SelectValue(h, select).children(
              categories.filter(({ value }) => value === model.category).map((item) => content(h, item))
            )
          ),
          SelectPopup(h, select).children(
            categories.map((item) => SelectItem(h, select, { value: item.value }).children(content(h, item)))
          )
        )
    })
})
