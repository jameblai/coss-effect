import { CircleAlertIcon } from "#lib/icons"
import { Button } from "#ui/button"
import { Card, CardDescription, CardFooter, CardHeader, CardPanel, CardTitle } from "#ui/card"
import { FieldLabel, FieldRoot } from "#ui/field"
import { FormRoot } from "#ui/form"
import { Input } from "#ui/input"
import { selectDefaults, SelectItem, SelectLabel, SelectPopup, SelectTrigger, SelectValue } from "#ui/select"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Field, Form, Select } from "effect/ui/kit"

const frameworks = [
  { label: "Next.js", value: "next" },
  { label: "Vite", value: "vite" },
  { label: "Remix", value: "remix" },
  { label: "Astro", value: "astro" }
]

const ParticleMessage = UiSchema.TaggedEnum({
  RequestedOpenFramework: {},
  RequestedCloseFramework: {},
  PickedFramework: { framework: Schema.String },
  SubmittedProjectForm: { name: Schema.String }
})

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ open: Schema.Boolean, framework: Schema.String, name: Schema.String }),
  message: ParticleMessage
}).make({
  init: () => ({ open: false, framework: "next", name: "" }),
  update: {
    RequestedOpenFramework: ($) => $.evolve({ open: true }),
    RequestedCloseFramework: ($) => $.evolve({ open: false }),
    PickedFramework: ($, { framework }) => $.evolve({ framework }),
    SubmittedProjectForm: ($, { name }) => $.evolve({ name })
  },
  view: (h, model) =>
    Card(h, { class: "w-full max-w-xs" }).children(
      CardHeader(h).children(
        CardTitle(h).children("Create project"),
        CardDescription(h).children("Deploy your new project in one-click.")
      ),
      CardPanel(h).children(
        Form(h, {
          onEmit: {
            Submitted: ({ fields }) => ParticleMessage.SubmittedProjectForm({ name: fields["name"] ?? "" })
          },
          view: (form) =>
            FormRoot(h, form, { class: "flex w-full flex-col gap-4" }).children(
              Field(h, {
                key: "name",
                view: (field) =>
                  FieldRoot(h, field).children(
                    FieldLabel(h, field).children("Name"),
                    Input(h, { element: field.control(h.input) }).attrs({
                      name: "name",
                      placeholder: "Name of your project",
                      type: "text",
                      value: model.name
                    })
                  )
              }),
              Field(h, {
                key: "framework",
                view: (field) =>
                  Select(h, {
                    props: { ...selectDefaults, open: model.open, value: model.framework, items: frameworks },
                    onEmit: {
                      RequestedOpen: () => ParticleMessage.RequestedOpenFramework(),
                      RequestedClose: () => ParticleMessage.RequestedCloseFramework(),
                      Picked: ({ value }) => ParticleMessage.PickedFramework({ framework: String(value) }),
                      Settled: () => undefined
                    },
                    view: (select) =>
                      field.focusWithin(FieldRoot(h, field)).children(
                        SelectLabel(h, select).children("Framework"),
                        SelectTrigger(h, select, { element: field.member(h.button) }).children(SelectValue(h, select)),
                        SelectPopup(h, select).children(
                          frameworks.map(({ label, value }) => SelectItem(h, select, { value }).children(label))
                        )
                      )
                  })
              }),
              Button(h, { class: "w-full", props: { type: "submit" } }).children("Deploy")
            )
        })
      ),
      CardFooter(h).children(
        h.div.class("flex gap-1 text-muted-foreground text-xs").children(
          CircleAlertIcon(h, { class: "size-3 h-lh shrink-0" }),
          h.p.children("This will take a few seconds to complete.")
        )
      )
    )
})
