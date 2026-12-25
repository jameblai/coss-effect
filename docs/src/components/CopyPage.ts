import { Button } from "#ui/button"
import { Schema } from "effect"
import { Command, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { CopyText, WaitAfterCopy } from "../lib/clipboard.ts"
import { Copy01Icon, Tick02Icon } from "../lib/icons.ts"

const CopyPageMessage = UiSchema.TaggedEnum({
  ClickedCopy: {},
  CompletedCopy: { copied: Schema.Boolean },
  CompletedWait: {}
})

/** The button that copies the whole page as Markdown. */
export const CopyPage = Html.component({
  name: "CopyPage",
  props: Schema.Struct({ markdown: Schema.String }),
  model: Schema.Struct({ copied: Schema.Boolean }),
  message: CopyPageMessage
}).make({
  init: () => ({ copied: false }),
  update: {
    ClickedCopy: ($) =>
      $.run(
        CopyText.make({ text: $.props.markdown }).pipe(
          Command.map((copied) => CopyPageMessage.CompletedCopy({ copied }))
        )
      ),
    CompletedCopy: ($, { copied }) =>
      copied
        ? $.evolve({ copied }).run(WaitAfterCopy.make().pipe(Command.map(() => CopyPageMessage.CompletedWait())))
        : $.model,
    CompletedWait: ($) => $.evolve({ copied: false })
  },
  view: (h, model) =>
    Button(h, { onPress: CopyPageMessage.ClickedCopy(), size: "xs", variant: "outline" }).children(
      model.copied ? Tick02Icon(h, { strokeWidth: 2.5 }) : Copy01Icon(h, { strokeWidth: 2.5 }),
      "Copy Markdown"
    )
})
