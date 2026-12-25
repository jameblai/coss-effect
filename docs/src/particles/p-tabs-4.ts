import { TabsList, TabsPanel, TabsRoot, TabsTab } from "#ui/tabs"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Tabs } from "effect/ui/kit"

const items = [
  { label: "Tab 1", value: "tab-1" },
  { label: "Tab 2", value: "tab-2" },
  { label: "Tab 3", value: "tab-3" }
]

const ParticleMessage = UiSchema.TaggedEnum({ SelectedTab: { tab: Schema.String } })

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ tab: Schema.String }),
  message: ParticleMessage
}).make({
  init: () => ({ tab: "tab-1" }),
  update: {
    SelectedTab: ($, { tab }) => $.evolve({ tab })
  },
  view: (h, model) =>
    Tabs(h, {
      props: { value: model.tab, tabs: items, orientation: "vertical" },
      onEmit: { Selected: ({ value }) => ParticleMessage.SelectedTab({ tab: value }) },
      view: (tabs) =>
        TabsRoot(h, tabs, { class: "w-full flex-row" }).children(
          h.div.class("border-s").children(
            TabsList(h, tabs, { variant: "underline" }).children(
              items.map(({ label, value }) => TabsTab(h, tabs, { value }).children(label))
            )
          ),
          items.map(({ label, value }) =>
            TabsPanel(h, tabs, { value })?.children(
              h.p.class("p-4 text-center text-muted-foreground text-xs").children(`${label} content`)
            )
          )
        )
    })
})
