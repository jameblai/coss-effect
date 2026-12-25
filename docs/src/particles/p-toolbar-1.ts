import { Icon } from "#lib/icons"
import { Button } from "#ui/button"
import { selectDefaults, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "#ui/select"
import { ToggleGroupItem, ToggleGroupRoot } from "#ui/toggle-group"
import { ToolbarButton, ToolbarGroup, ToolbarRoot, ToolbarSeparator } from "#ui/toolbar"
import { type TooltipParts, TooltipPopup, TooltipTrigger } from "#ui/tooltip"
import { Schema } from "effect"
import { UiSchema, type View } from "effect/ui"
import { Html } from "effect/ui/html"
import { Select, ToggleGroup, Toolbar, Tooltip, TooltipProvider } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({
  ToggledAlignment: { alignment: Schema.Array(Schema.String) },
  RequestedOpenFonts: {},
  RequestedCloseFonts: {},
  PickedFont: { font: Schema.String },
  RequestedOpenHint: { hint: Schema.String },
  RequestedCloseHint: { hint: Schema.String }
})

const fonts = [
  { label: "Helvetica", value: "helvetica" },
  { label: "Arial", value: "arial" },
  { label: "Times New Roman", value: "times-new-roman" }
]

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({
    alignment: Schema.Array(Schema.String),
    fontsOpen: Schema.Boolean,
    font: Schema.String,
    hint: Schema.NullOr(Schema.String)
  }),
  message: ParticleMessage
}).make({
  init: () => ({ alignment: ["left"], fontsOpen: false, font: "helvetica", hint: null }),
  update: {
    ToggledAlignment: ($, { alignment }) => $.evolve({ alignment }),
    RequestedOpenFonts: ($) => $.evolve({ fontsOpen: true, hint: null }),
    RequestedCloseFonts: ($) => $.evolve({ fontsOpen: false }),
    PickedFont: ($, { font }) => $.evolve({ font }),
    // The list of fonts covers its button, which has no tooltip meanwhile.
    RequestedOpenHint: ($, { hint }) => ($.model.fontsOpen ? $.model : $.evolve({ hint })),
    RequestedCloseHint: ($, { hint }) => ($.model.hint === hint ? $.evolve({ hint: null }) : $.model)
  },
  view: (h, model) => {
    const alignments = [
      {
        value: "left",
        label: "Align left",
        icon: Icon(h, "text-align-start", [
          ["path", { d: "M21 5H3" }],
          ["path", { d: "M15 12H3" }],
          ["path", { d: "M17 19H3" }]
        ])
      },
      {
        value: "center",
        label: "Align center",
        icon: Icon(h, "text-align-center", [
          ["path", { d: "M21 5H3" }],
          ["path", { d: "M17 12H7" }],
          ["path", { d: "M19 19H5" }]
        ])
      },
      {
        value: "right",
        label: "Align right",
        icon: Icon(h, "text-align-end", [
          ["path", { d: "M21 5H3" }],
          ["path", { d: "M21 12H9" }],
          ["path", { d: "M21 19H7" }]
        ])
      }
    ]
    const formats = [
      {
        value: "currency",
        label: "Format as currency",
        icon: Icon(h, "dollar-sign", [
          ["line", { x1: "12", x2: "12", y1: "2", y2: "22" }],
          ["path", { d: "M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" }]
        ])
      },
      {
        value: "percent",
        label: "Format as percent",
        icon: Icon(h, "percent", [
          ["line", { x1: "19", x2: "5", y1: "5", y2: "19" }],
          ["circle", { cx: "6.5", cy: "6.5", r: "2.5" }],
          ["circle", { cx: "17.5", cy: "17.5", r: "2.5" }]
        ])
      }
    ]
    type Msg = typeof ParticleMessage.Type
    const withHint = (value: string, label: string, trigger: (tooltip: TooltipParts) => View.Content<Msg>) =>
      Tooltip(h, {
        key: value,
        props: { open: model.hint === value, sideOffset: 8 },
        onEmit: {
          RequestedOpen: () => ParticleMessage.RequestedOpenHint({ hint: value }),
          RequestedClose: () => ParticleMessage.RequestedCloseHint({ hint: value })
        },
        view: (tooltip) => h.div.class("contents").children(trigger(tooltip), TooltipPopup(h, tooltip).children(label))
      })

    return TooltipProvider(h, {
      props: {},
      view: () =>
        Toolbar(h, {
          props: {
            items: [
              ...alignments.map(({ value }) => ({ value })),
              ...formats.map(({ value }) => ({ value, group: "format" })),
              { value: "font", group: "text" },
              { value: "save", group: "actions" }
            ],
            groups: [{ value: "format" }, { value: "text" }, { value: "actions" }]
          },
          view: (toolbar) =>
            ToolbarRoot(h, toolbar).attr("aria-label", "Formatting").children(
              ToggleGroup(h, {
                props: { items: alignments.map(({ value }) => ({ value })), value: model.alignment },
                onEmit: { Toggled: ({ value }) => ParticleMessage.ToggledAlignment({ alignment: value }) },
                view: (toggleGroup) =>
                  ToggleGroupRoot(h, toggleGroup, { class: "border-none p-0" }).children(
                    alignments.map(({ icon, label, value }) =>
                      withHint(value, label, (tooltip) =>
                        ToolbarButton(h, toolbar, {
                          value,
                          element: ToggleGroupItem(h, toggleGroup, {
                            value,
                            // The group styles its own children, and this item is one level down.
                            class: "focus-visible:z-10 pointer-coarse:after:min-w-auto",
                            element: TooltipTrigger(h, tooltip)
                          })
                        }).attr("aria-label", label).children(icon))
                    )
                  )
              }),
              ToolbarSeparator(h, toolbar),
              ToolbarGroup(h, toolbar, { value: "format" }).children(
                formats.map(({ icon, label, value }) =>
                  withHint(value, label, (tooltip) =>
                    Button(h, {
                      element: ToolbarButton(h, toolbar, { value, element: TooltipTrigger(h, tooltip) }),
                      size: "icon",
                      variant: "ghost"
                    }).attr("aria-label", label).children(icon))
                )
              ),
              ToolbarSeparator(h, toolbar),
              ToolbarGroup(h, toolbar, { value: "text" }).children(
                Select(h, {
                  props: { ...selectDefaults, items: fonts, open: model.fontsOpen, value: model.font },
                  onEmit: {
                    RequestedOpen: () => ParticleMessage.RequestedOpenFonts(),
                    RequestedClose: () => ParticleMessage.RequestedCloseFonts(),
                    Picked: ({ value }) => ParticleMessage.PickedFont({ font: String(value) }),
                    Settled: () => undefined
                  },
                  view: (select) =>
                    h.div.class("contents").children(
                      withHint("font", "Select a different font", (tooltip) =>
                        ToolbarButton(h, toolbar, {
                          value: "font",
                          element: SelectTrigger(h, select, { element: TooltipTrigger(h, tooltip) })
                        }).attr("aria-label", "Font").children(SelectValue(h, select))),
                      SelectPopup(h, select).children(
                        fonts.map(({ label, value }) => SelectItem(h, select, { value }).children(label))
                      )
                    )
                })
              ),
              ToolbarSeparator(h, toolbar),
              ToolbarGroup(h, toolbar, { value: "actions" }).children(
                Button(h, { element: ToolbarButton(h, toolbar, { value: "save" }) }).children("Save")
              )
            )
        })
    })
  }
})
