import { Button } from "#ui/button"
import { Checkbox } from "#ui/checkbox"
import { FieldDescription, FieldError, FieldLabel, FieldRoot } from "#ui/field"
import { FormRoot } from "#ui/form"
import { Input } from "#ui/input"
import { selectDefaults, SelectLabel, SelectTrigger, SelectValue } from "#ui/select"
import { Button as CossButton } from "@coss/ui/components/button"
import { Checkbox as CossCheckbox } from "@coss/ui/components/checkbox"
import {
  Field as CossField,
  FieldDescription as CossFieldDescription,
  FieldError as CossFieldError,
  FieldLabel as CossFieldLabel
} from "@coss/ui/components/field"
import { Form as CossForm } from "@coss/ui/components/form"
import { Input as CossInput } from "@coss/ui/components/input"
import {
  Select as CossSelect,
  SelectTrigger as CossSelectTrigger,
  SelectValue as CossSelectValue
} from "@coss/ui/components/select"
import { Field, Form, Select } from "effect/ui/kit"
import { afterEach, describe, expect, it } from "vitest"
import { parity } from "../support/parity.tsx"

const ignore = { Submitted: () => undefined }

describe("form", () => {
  afterEach(() => document.documentElement.classList.remove("dark"))

  it("bare", async () => {
    const result = await parity({
      reference: <CossForm />,
      effect: (h) => Form(h, { onEmit: ignore, view: (form) => FormRoot(h, form) })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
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
              Button(h, { props: { type: "submit" } }).children("Submit")
            )
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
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
              Button(h, { loading: true, props: { type: "submit" } }).children("Submit")
            )
        })
    })
    expect(result.pixels).toEqual([])
    expect(result.rendered).toEqual([])
  })

  // A page's whole form: an input, a select and a checkbox beside its label, each in a field.
  it.each(["light", "dark"])("a page's form, sent with a mistake in it, %s", async (theme) => {
    document.documentElement.classList.toggle("dark", theme === "dark")
    const roles = [{ label: "Developer", value: "developer" }, { label: "Designer", value: "designer" }]
    const result = await parity({
      reference: (
        <CossForm className="flex w-full flex-col gap-4">
          <CossField invalid name="fullName">
            <CossFieldLabel>
              Full Name <span className="text-destructive">*</span>
            </CossFieldLabel>
            <CossInput placeholder="John Doe" required type="text" />
            <CossFieldError match>Please enter a valid name.</CossFieldError>
          </CossField>
          <CossField name="role">
            <CossFieldLabel>Role</CossFieldLabel>
            <CossSelect defaultValue="designer" items={roles}>
              <CossSelectTrigger>
                <CossSelectValue />
              </CossSelectTrigger>
            </CossSelect>
            <CossFieldDescription>This is an optional field</CossFieldDescription>
          </CossField>
          <CossField name="newsletter">
            <div className="flex items-center gap-2">
              <CossCheckbox defaultChecked />
              <CossFieldLabel className="cursor-pointer">Subscribe to newsletter</CossFieldLabel>
            </div>
          </CossField>
          <CossButton type="submit">Submit</CossButton>
        </CossForm>
      ),
      effect: (h) =>
        Form(h, {
          onEmit: ignore,
          view: (form) =>
            FormRoot(h, form, { class: "flex w-full flex-col gap-4" }).children(
              Field(h, {
                key: "fullName",
                props: { invalid: true },
                view: (field) =>
                  FieldRoot(h, field).children(
                    FieldLabel(h, field).children("Full Name ", h.span.class("text-destructive").children("*")),
                    Input(h, { element: field.control(h.input) })
                      .attrs({ name: "fullName", placeholder: "John Doe", type: "text" }),
                    FieldError(h, field)?.children("Please enter a valid name.")
                  )
              }),
              Field(h, {
                key: "role",
                props: { described: true, filled: true },
                view: (field) =>
                  Select(h, {
                    props: { ...selectDefaults, items: roles, name: "role", open: false, value: "designer" },
                    onEmit: () => undefined,
                    view: (select) =>
                      field.focusWithin(FieldRoot(h, field)).children(
                        SelectLabel(h, select).children("Role"),
                        SelectTrigger(h, select, { element: field.member(h.button) }).children(SelectValue(h, select)),
                        FieldDescription(h, field).children("This is an optional field")
                      )
                  })
              }),
              Field(h, {
                key: "newsletter",
                props: { filled: true },
                view: (field) =>
                  FieldRoot(h, field).children(
                    h.div.class("flex items-center gap-2").children(
                      Checkbox(h, { element: field.control(h.button), props: { checked: true, name: "newsletter" } }),
                      FieldLabel(h, field, { class: "cursor-pointer" }).children("Subscribe to newsletter")
                    )
                  )
              }),
              Button(h, { props: { type: "submit" } }).children("Submit")
            )
        })
    })
    expect(result.pixels).toEqual([])
    // The kit's <button> for the checkbox's <span>: the browser's defaults for a button, and the class that sets its
    // box where the span's is on a line of text.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "form > field[3] > div > checkbox: appearance "none" is "button"",
        "form > field[3] > div > checkbox: text-align "start" is "center"",
        "form > field[3] > div > checkbox: vertical-align "baseline" is "1px"",
      ]
    `)
  })
})
