// #region import
import { SegmentedControl, SegmentedControlItem } from "#ui/segmented-control"
import { RadioGroup } from "effect/ui/kit"
// #endregion
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

// #region periods
const periods = [
  { label: "Monthly", value: "monthly" },
  { label: "Yearly", value: "yearly" }
]
// #endregion

const Message = UiSchema.TaggedEnum({ PickedPeriod: { period: Schema.String } })

export const Usage = Html.component({
  name: "Usage",
  model: Schema.Struct({ period: Schema.String }),
  message: Message
}).make({
  init: () => ({ period: "monthly" }),
  // #region update
  update: {
    PickedPeriod: ($, { period }) => $.evolve({ period })
  },
  // #endregion
  view: (h, model) =>
    // #region usage
    RadioGroup(h, {
      props: { value: model.period, items: periods },
      onEmit: { Picked: ({ value }) => Message.PickedPeriod({ period: value }) },
      view: (radioGroup) =>
        SegmentedControl(h, { element: radioGroup.root(h.div) }).attr("aria-label", "Billing period").children(
          periods.map(({ label, value }) =>
            SegmentedControlItem(h, {
              element: radioGroup.radio({ element: h.button, value })
            }).children(label)
          )
        )
    })
  // #endregion
})

export const navigation = <Msg>(h: Html.H<Msg>) =>
  // #region navigation
  SegmentedControl(h, { element: h.nav.attr("aria-label", "Project sections") }).children(
    SegmentedControlItem(h, { element: h.a.attrs({ "aria-current": "page", href: "/overview" }) })
      .children("Overview"),
    SegmentedControlItem(h, { element: h.a.attr("href", "/activity") }).children("Activity")
  )
// #endregion
