import { Button } from "#ui/button"
import { Effect, Layer, Schema } from "effect"
import { UiSchema } from "effect/ui"
import { BrowserHost, Html } from "effect/ui/html"
import "./app.css"

const Message = UiSchema.TaggedEnum({ ClickedSave: {} })

const App = Html.component({
  name: "App",
  model: Schema.Struct({ saves: Schema.Number }),
  message: Message
}).make({
  init: () => ({ saves: 0 }),
  update: {
    ClickedSave: ($) => $.evolve({ saves: $.model.saves + 1 })
  },
  view: (h, { saves }) =>
    h.main.class("flex min-h-svh flex-col items-center justify-center gap-4").children(
      Button(h, { onPress: Message.ClickedSave() }).children("Save"),
      h.p.class("text-muted-foreground text-sm").children(`Saved ${saves} times`)
    )
})

const Main = BrowserHost.mount(App, {}, document.getElementById("app")!)

Layer.launch(Main).pipe(Effect.runFork)
