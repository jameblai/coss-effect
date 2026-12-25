// #region import
import { TabsList, TabsPanel, TabsRoot, TabsTab } from "#ui/tabs"
import { Tabs } from "effect/ui/kit"
// #endregion
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const Message = UiSchema.TaggedEnum({ SelectedTab: { tab: Schema.String } })

export const Usage = Html.component({
  name: "Usage",
  model: Schema.Struct({ tab: Schema.String }),
  message: Message
}).make({
  init: () => ({ tab: "tab-1" }),
  // #region update
  update: {
    SelectedTab: ($, { tab }) => $.evolve({ tab })
  },
  // #endregion
  view: (h, model) =>
    // #region usage
    Tabs(h, {
      props: {
        value: model.tab,
        tabs: [{ value: "tab-1" }, { value: "tab-2" }, { value: "tab-3" }]
      },
      onEmit: { Selected: ({ value }) => Message.SelectedTab({ tab: value }) },
      view: (tabs) =>
        TabsRoot(h, tabs).children(
          TabsList(h, tabs).children(
            TabsTab(h, tabs, { value: "tab-1" }).children("Tab 1"),
            TabsTab(h, tabs, { value: "tab-2" }).children("Tab 2"),
            TabsTab(h, tabs, { value: "tab-3" }).children("Tab 3")
          ),
          TabsPanel(h, tabs, { value: "tab-1" })?.children("Tab 1 content"),
          TabsPanel(h, tabs, { value: "tab-2" })?.children("Tab 2 content"),
          TabsPanel(h, tabs, { value: "tab-3" })?.children("Tab 3 content")
        )
    })
  // #endregion
})
