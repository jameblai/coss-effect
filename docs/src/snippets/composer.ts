// #region import
import { Button } from "#ui/button"
import {
  Composer,
  ComposerActionGroup,
  ComposerActions,
  ComposerInput,
  ComposerSubmit,
  ComposerValue,
  getComposerText
} from "#ui/composer"
// #endregion
import type { ComposerParts } from "#ui/composer"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"

export const plainInput = <Msg>(h: Html.H<Msg>, composer: ComposerParts) =>
  // #region input
  ComposerInput(h, composer, { element: h.div.attr("aria-label", "Message") })
// #endregion

export const textareaInput = <Msg>(h: Html.H<Msg>, composer: ComposerParts) =>
  // #region textarea
  ComposerInput(h, composer, { element: h.textarea.attr("aria-label", "Message") })
// #endregion

export const anatomy = <Msg>(h: Html.H<Msg>) =>
  // #region anatomy
  Composer(h, {
    children: (composer) => [
      ComposerInput(h, composer, {
        element: h.div.attr("aria-label", "Message"),
        placeholder: "Write a message…"
      }),
      ComposerActions(h).children(
        ComposerActionGroup(h), // Optional leading buttons
        ComposerActionGroup(h, { align: "end" }).children(
          Button(h, { element: ComposerSubmit(h, composer) }).children("Send")
        )
      )
    ]
  })
// #endregion

// #region usage
const Message = UiSchema.TaggedEnum({
  EditedDraft: { draft: ComposerValue },
  SubmittedDraft: { draft: ComposerValue }
})

export const MessageComposer = Html.component({
  name: "MessageComposer",
  model: Schema.Struct({ draft: ComposerValue, sent: Schema.Array(Schema.String) }),
  message: Message
}).make({
  init: () => ({ draft: [], sent: [] }),
  update: {
    EditedDraft: ($, { draft }) => $.evolve({ draft }),
    SubmittedDraft: ($, { draft }) => $.evolve({ draft: [], sent: (sent) => [...sent, getComposerText(draft)] })
  },
  view: (h, model) =>
    Composer(h, {
      value: model.draft,
      onValueChange: (draft) => Message.EditedDraft({ draft }),
      onSubmit: (draft) => Message.SubmittedDraft({ draft }),
      children: (composer) => [
        ComposerInput(h, composer, {
          element: h.textarea.attr("aria-label", "Message"),
          placeholder: "Write a message…"
        }),
        ComposerActions(h).children(
          ComposerActionGroup(h, { align: "end" }).children(
            Button(h, { element: ComposerSubmit(h, composer) }).children("Send")
          )
        )
      ]
    })
})
// #endregion

export const submission = <Msg>(
  h: Html.H<Msg>,
  model: { readonly sending: boolean; readonly attachments: ReadonlyArray<string> },
  Message: { readonly SubmittedDraft: (args: { readonly draft: ComposerValue }) => Msg }
) =>
  // #region submission
  Composer(h, {
    submitDisabled: model.sending,
    allowEmpty: model.attachments.length > 0,
    onSubmit: (draft) => Message.SubmittedDraft({ draft })
    // children: the input and the actions
  })
// #endregion

export const insideForm = <Msg>(h: Html.H<Msg>) =>
  // #region form
  h.form.children(
    Composer(h, {
      element: h.div,
      name: "message",
      submitOnEnter: "never",
      children: (composer) => [
        ComposerInput(h, composer, { element: h.div.attr("aria-label", "Message") })
      ]
    }),
    Button(h, { props: { type: "submit" } }).children("Save")
  )
// #endregion

export const rows = <Msg>(h: Html.H<Msg>) =>
  // #region rows
  Composer(h, {
    class: "[--composer-min-rows:2] [--composer-max-rows:3] md:[--composer-min-rows:3] md:[--composer-max-rows:6]",
    children: (composer) => [
      ComposerInput(h, composer, { element: h.textarea.attr("aria-label", "Message") }),
      ComposerActions(h).children(
        ComposerActionGroup(h, { align: "end" }).children(
          Button(h, { element: ComposerSubmit(h, composer) }).children("Send")
        )
      )
    ]
  })
// #endregion
