// #region import
import { AccordionItemRoot, AccordionPanel, AccordionRoot, AccordionTrigger } from "#ui/accordion"
import { Accordion, AccordionItem } from "effect/ui/kit"
// #endregion
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const Message = UiSchema.TaggedEnum({ ToggledItems: { open: Schema.Array(Schema.String) } })

export const Usage = Html.component({
  name: "Usage",
  model: Schema.Struct({ open: Schema.Array(Schema.String) }),
  message: Message
}).make({
  init: () => ({ open: [] }),
  // #region update
  update: {
    ToggledItems: ($, { open }) => $.evolve({ open })
  },
  // #endregion
  view: (h, model) =>
    // #region usage
    Accordion(h, {
      props: { value: model.open },
      onEmit: { Toggled: ({ value }) => Message.ToggledItems({ open: value }) },
      view: (accordion) =>
        AccordionRoot(h, accordion).children(
          AccordionItem(h, {
            key: "item-1",
            props: { value: "item-1" },
            view: (item) =>
              AccordionItemRoot(h, item).children(
                AccordionTrigger(h, item).children("Is it accessible?"),
                AccordionPanel(h, item)?.children(
                  "Yes. It adheres to the WAI-ARIA design pattern."
                )
              )
          })
        )
    })
  // #endregion
})
