import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, Form } from "effect/ui/kit"
import { afterEach, describe, expect, it } from "vitest"
import { userEvent } from "vitest/browser"
import { Button } from "#ui/button"
import { FieldError, FieldLabel, FieldRoot } from "#ui/field"
import { FormRoot } from "#ui/form"
import { Input } from "#ui/input"
import { mount, type Mounted } from "../support/mount.ts"

const Message = UiSchema.TaggedEnum({
  UpdatedNameInput: { value: Schema.String },
  UpdatedEmailInput: { value: Schema.String },
  SubmittedSignupForm: { email: Schema.String }
})

const Example = Html.component({
  name: "Example",
  model: Schema.Struct({
    name: Schema.String,
    email: Schema.String,
    submitted: Schema.Boolean,
    sent: Schema.NullOr(Schema.String)
  }),
  message: Message
}).make({
  init: () => ({ name: "", email: "", submitted: false, sent: null }),
  update: {
    UpdatedNameInput: ($, { value }) => $.evolve({ name: value }),
    UpdatedEmailInput: ($, { value }) => $.evolve({ email: value }),
    SubmittedSignupForm: ($, { email }) =>
      $.model.name !== "" && email.includes("@")
        ? $.evolve({ submitted: true, sent: email })
        : $.evolve({ submitted: true })
  },
  view: (h, model) =>
    h.div.children(
      Form(h, {
        onEmit: { Submitted: ({ fields }) => Message.SubmittedSignupForm({ email: fields["email"] ?? "" }) },
        view: (form) =>
          FormRoot(h, form, { class: "flex w-full max-w-64 flex-col gap-4" }).children(
            Field(h, {
              key: "name",
              props: { invalid: model.submitted && model.name === "" },
              view: (field) =>
                FieldRoot(h, field).children(
                  FieldLabel(h, field).children("Name"),
                  Input(h, {
                    element: field.control(h.input),
                    props: { value: model.name },
                    onUpdate: ({ value }) => Message.UpdatedNameInput({ value })
                  }).attr("name", "name"),
                  FieldError(h, field)?.children("Enter your name")
                )
            }),
            Field(h, {
              key: "email",
              props: { invalid: model.submitted && !model.email.includes("@") },
              view: (field) =>
                FieldRoot(h, field).children(
                  FieldLabel(h, field).children("Email"),
                  Input(h, {
                    element: field.control(h.input),
                    props: { value: model.email },
                    onUpdate: ({ value }) => Message.UpdatedEmailInput({ value })
                  }).attrs({ name: "email", type: "email" }),
                  FieldError(h, field)?.children("Please enter a valid email.")
                )
            }),
            Button(h, { type: "submit" }).children("Submit")
          )
      }),
      h.output.children(model.sent ?? "")
    )
})

describe("form", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
  })

  const inputs = () => document.querySelectorAll<HTMLInputElement>("[data-slot=input]")
  const errors = () => Array.from(document.querySelectorAll("[data-slot=field-error]"), (error) => error.textContent)

  it("focuses the first invalid field after a submit, and submits once the fields are valid", async () => {
    mounted = await mount(Example)
    expect(document.querySelector("form")!.noValidate).toBe(true)

    await userEvent.click(document.querySelector("button[type=submit]")!)
    await mounted.settle()
    expect(errors()).toEqual(["Enter your name", "Please enter a valid email."])
    expect(document.activeElement).toBe(inputs()[0])

    await userEvent.keyboard("Ada")
    await userEvent.click(document.querySelector("button[type=submit]")!)
    await mounted.settle()
    expect(errors()).toEqual(["Please enter a valid email."])
    expect(document.activeElement).toBe(inputs()[1])

    await userEvent.keyboard("ada@coss.com{Enter}")
    await mounted.settle()
    expect(errors()).toEqual([])
    expect(document.querySelector("output")!.textContent).toBe("ada@coss.com")
  })
})
