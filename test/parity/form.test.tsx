import { Button as CossButton } from "@coss/ui/components/button"
import { Field as CossField, FieldError as CossFieldError, FieldLabel as CossFieldLabel } from "@coss/ui/components/field"
import { Form as CossForm } from "@coss/ui/components/form"
import { Input as CossInput } from "@coss/ui/components/input"
import { Field, Form } from "effect/ui/kit"
import { describe, expect, it } from "vitest"
import { Button } from "#ui/button"
import { FieldError, FieldLabel, FieldRoot } from "#ui/field"
import { FormRoot } from "#ui/form"
import { Input } from "#ui/input"
import { parity } from "../support/parity.tsx"

const ignore = { Submitted: () => undefined }

describe("form", () => {
  it("bare", async () => {
    const result = await parity({
      reference: <CossForm />,
      effect: (h) => Form(h, { onEmit: ignore, view: (form) => FormRoot(h, form) })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })

  it("an email field and a submit button", async () => {
    const result = await parity({
      reference: (
        <CossForm className="flex w-full max-w-64 flex-col gap-4">
          <CossField name="email">
            <CossFieldLabel>Email</CossFieldLabel>
            <CossInput placeholder="you@example.com" required type="email" />
            <CossFieldError>Please enter a valid email.</CossFieldError>
          </CossField>
          <CossButton type="submit">Submit</CossButton>
        </CossForm>
      ),
      effect: (h) =>
        Form(h, {
          onEmit: ignore,
          view: (form) =>
            FormRoot(h, form, { class: "flex w-full max-w-64 flex-col gap-4" }).children(
              Field(h, {
                view: (field) =>
                  FieldRoot(h, field).children(
                    FieldLabel(h, field).children("Email"),
                    Input(h, { element: field.control(h.input) }).attrs({
                      name: "email",
                      placeholder: "you@example.com",
                      required: "",
                      type: "email"
                    }),
                    FieldError(h, field)?.children("Please enter a valid email.")
                  )
              }),
              Button(h, { type: "submit" }).children("Submit")
            )
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "form > field > field-label: id "(generated)" is (absent)",
        "form > field > input-control > input: aria-labelledby "@field-label" is (absent)",
      ]
    `)
  })

  it("errors from the server", async () => {
    const result = await parity({
      reference: (
        <CossForm className="flex w-full max-w-64 flex-col gap-4" errors={{ name: "Name is required" }}>
          <CossField name="name">
            <CossFieldLabel>Name</CossFieldLabel>
            <CossInput placeholder="Enter name" />
            <CossFieldError />
          </CossField>
          <CossField name="age">
            <CossFieldLabel>Age</CossFieldLabel>
            <CossInput placeholder="Enter age" />
            <CossFieldError />
          </CossField>
          <CossButton loading type="submit">
            Submit
          </CossButton>
        </CossForm>
      ),
      effect: (h) =>
        Form(h, {
          onEmit: ignore,
          view: (form) =>
            FormRoot(h, form, { class: "flex w-full max-w-64 flex-col gap-4" }).children(
              Field(h, {
                key: "name",
                props: { invalid: true },
                view: (field) =>
                  FieldRoot(h, field).children(
                    FieldLabel(h, field).children("Name"),
                    Input(h, { element: field.control(h.input) }).attrs({ name: "name", placeholder: "Enter name" }),
                    FieldError(h, field)?.children("Name is required")
                  )
              }),
              Field(h, {
                key: "age",
                view: (field) =>
                  FieldRoot(h, field).children(
                    FieldLabel(h, field).children("Age"),
                    Input(h, { element: field.control(h.input) }).attrs({ name: "age", placeholder: "Enter age" }),
                    FieldError(h, field)?.children("Age is required")
                  )
              }),
              Button(h, { loading: true, type: "submit" }).children("Submit")
            )
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "form > field[1] > field-label: id "(generated)" is (absent)",
        "form > field[1] > input-control > input: aria-labelledby "@field-label" is (absent)",
        "form > field[2] > field-label: id "(generated)" is (absent)",
        "form > field[2] > input-control > input: aria-labelledby "@field-label" is (absent)",
      ]
    `)
  })

  it("on an element of the caller's", async () => {
    const result = await parity({
      reference: <CossForm className="gap-4" render={<form className="flex" id="signup" />} />,
      effect: (h) =>
        Form(h, {
          onEmit: ignore,
          view: (form) => FormRoot(h, form, { class: "gap-4", element: h.form.class("flex").attr("id", "signup") })
        })
    })
    expect(result.design).toEqual([])
    expect(result.rendered).toEqual([])
    expect(result.deviations).toMatchInlineSnapshot(`[]`)
  })
})
