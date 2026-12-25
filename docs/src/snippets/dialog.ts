import { Button } from "#ui/button"
// #region import
import {
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPanel,
  DialogPopup,
  DialogTitle,
  DialogTrigger
} from "#ui/dialog"
import { Dialog } from "effect/ui/kit"
// #endregion
import type { DialogParts } from "#ui/dialog"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

const Message = UiSchema.TaggedEnum({ RequestedOpenDialog: {}, RequestedCloseDialog: {} })

export const Usage = Html.component({
  name: "Usage",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: Message
}).make({
  init: () => ({ open: false }),
  // #region update
  update: {
    RequestedOpenDialog: ($) => $.evolve({ open: true }),
    RequestedCloseDialog: ($) => $.evolve({ open: false })
  },
  // #endregion
  view: (h, model) =>
    // #region usage
    Dialog(h, {
      props: { open: model.open },
      onEmit: {
        RequestedOpen: () => Message.RequestedOpenDialog(),
        RequestedClose: () => Message.RequestedCloseDialog(),
        Settled: () => undefined
      },
      view: (dialog) =>
        h.div.children(
          DialogTrigger(h, dialog).children("Open Dialog"),
          DialogPopup(h, dialog)?.children(
            DialogHeader(h).children(
              DialogTitle(h, dialog).children("Dialog Title"),
              DialogDescription(h, dialog).children("Dialog Description")
            ),
            DialogPanel(h, { children: ["Content"] }),
            DialogFooter(h).children(DialogClose(h, dialog).children("Close"))
          )
        )
    })
  // #endregion
})

export const footers = <Msg>(h: Html.H<Msg>, dialog: DialogParts) => [
  // #region footer
  // Default variant (with border and background)
  DialogFooter(h).children(
    DialogClose(h, dialog).children("Cancel"),
    Button(h).children("Save")
  ),

  // Bare variant (no border or background)
  DialogFooter(h, { variant: "bare" }).children(
    DialogClose(h, dialog).children("Cancel"),
    Button(h).children("Save")
  )
  // #endregion
]

export const panel = <Msg>(h: Html.H<Msg>) =>
  // #region panel
  DialogPanel(h, {
    children: [
      // Long content that will scroll if it exceeds the dialog height
      h.div.children("...")
    ]
  })
// #endregion
