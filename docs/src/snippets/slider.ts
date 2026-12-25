// #region import
import { Slider, SliderValue } from "#ui/slider"
// #endregion
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const Message = UiSchema.TaggedEnum({ MovedVolume: { volume: Schema.Number } })

export const Usage = Html.component({
  name: "Usage",
  model: Schema.Struct({ volume: Schema.Number }),
  message: Message
}).make({
  init: () => ({ volume: 50 }),
  // #region update
  update: {
    MovedVolume: ($, { volume }) => $.evolve({ volume })
  },
  // #endregion
  view: (h, model) =>
    // #region usage
    Slider(h, {
      getAriaLabel: () => "Volume",
      props: { value: model.volume },
      onEmit: {
        Moved: ({ value }) => typeof value === "number" ? Message.MovedVolume({ volume: value }) : undefined
      },
      children: (slider) => [SliderValue(h, slider)]
    })
  // #endregion
})

interface Prices {
  readonly prices: ReadonlyArray<number>
}

export const range = <Msg>(h: Html.H<Msg>, model: Prices, Message: { MovedPrices(fields: Prices): Msg }) =>
  // #region range
  Slider(h, {
    getAriaLabel: (index) => index === 0 ? "Minimum price" : "Maximum price",
    props: { value: model.prices },
    onEmit: {
      Moved: ({ value }) => typeof value === "number" ? undefined : Message.MovedPrices({ prices: value })
    }
  })
// #endregion
