import { cn } from "#lib/cn"
import { TabsList, TabsRoot, TabsTab } from "#ui/tabs"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Tabs } from "effect/ui/kit"
import { drawnElements } from "../lib/elements.ts"
import { Code } from "../lib/page.ts"
import { CodeBlock, plainTabsList } from "./CodeBlock.ts"

const ComponentPreviewMessage = UiSchema.TaggedEnum({ SelectedTab: { value: Schema.String } })

/** An example in its frame, beside the code it runs. The example stays drawn, and keeps its state, under the code. */
export const ComponentPreview = Html.component({
  name: "ComponentPreview",
  props: Schema.Struct({
    align: drawnElements.ComponentPreview.fields.align,
    class: drawnElements.ComponentPreview.fields.class,
    code: Code
  }),
  model: Schema.Struct({
    tab: Schema.String,
    /** Whether the code was shown. It is most of the page, so it isn't drawn before, and then it stays. */
    codeDrawn: Schema.Boolean
  }),
  message: ComponentPreviewMessage,
  slots: ["example"]
}).make({
  init: () => ({ codeDrawn: false, tab: "preview" }),
  update: { SelectedTab: ($, { value }) => $.evolve({ codeDrawn: $.model.codeDrawn || value === "code", tab: value }) },
  view: (h, { codeDrawn, tab }) =>
    h.div.class(cn("group relative mt-4 mb-12 flex flex-col gap-2", h.props.class)).children(
      Tabs(h, {
        props: { tabs: [{ value: "preview" }, { value: "code" }], value: tab },
        onEmit: { Selected: ({ value }) => ComponentPreviewMessage.SelectedTab({ value }) },
        view: (tabs) =>
          TabsRoot(h, tabs).children(
            h.div.class("flex items-center justify-between").children(
              TabsList(h, tabs, { class: plainTabsList }).children(
                TabsTab(h, tabs, { class: "rounded-lg", value: "preview" }).children("Preview"),
                TabsTab(h, tabs, { class: "rounded-lg", value: "code" }).children("Code")
              )
            )
          )
      }),
      h.div.class("relative rounded-xl border not-dark:bg-card").attr("data-tab", tab).children(
        h.div.class("invisible data-[active=true]:visible").attr("data-active", String(tab === "preview")).children(
          h.div
            .class(
              "flex h-[450px] w-full justify-center overflow-y-auto p-10 data-[align=start]:items-start data-[align=end]:items-end data-[align=center]:items-center max-sm:px-6"
            )
            .attr("data-align", h.props.align ?? "center")
            .children( // An example's placeholder link (`#settings`) leaves the page where it is.
              h.div.attrs({ "data-slot": "preview", "data-scroll": "false" }).children(h.slots.example)
            )
        ),
        h.div
          .class(
            "absolute inset-0 hidden overflow-hidden data-[active=true]:block **:[figure]:m-0! **:[pre]:h-[450px]"
          )
          .attrs({ "data-active": String(tab === "code"), "data-slot": "code" })
          .children(h.div.class("relative").children(codeDrawn && CodeBlock(h, { code: h.props.code })))
      )
    )
})
