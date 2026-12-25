import { Icon } from "#lib/icons"
import { Button } from "#ui/button"
import {
  Composer,
  ComposerActionGroup,
  ComposerActions,
  ComposerInput,
  ComposerItem,
  ComposerList,
  ComposerPopup,
  ComposerSubmit,
  ComposerValue
} from "#ui/composer"
import { drawerDefaults, DrawerHeader, DrawerPanel, DrawerPopup, DrawerTitle, DrawerTrigger } from "#ui/drawer"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Drawer } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({
  RequestedOpenDrawer: {},
  RequestedCloseDrawer: {},
  EditedDraft: { draft: ComposerValue },
  SubmittedDraft: {}
})

const people = [
  { id: "alex", label: "Alex Morgan" },
  { id: "sam", label: "Sam Rivera" }
]

const actions = [
  { id: "summarize", label: "Summarize", type: "action" },
  { id: "rewrite", label: "Rewrite", type: "action" }
] as const

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ open: Schema.Boolean, draft: ComposerValue }),
  message: ParticleMessage
}).make({
  init: () => ({ open: false, draft: [] }),
  update: {
    RequestedOpenDrawer: ($) => $.evolve({ open: true }),
    RequestedCloseDrawer: ($) => $.evolve({ open: false }),
    EditedDraft: ($, { draft }) => $.evolve({ draft }),
    SubmittedDraft: ($) => $.evolve({ draft: [] })
  },
  view: (h, model) =>
    Drawer(h, {
      props: { ...drawerDefaults(), open: model.open },
      onEmit: {
        RequestedOpen: () => ParticleMessage.RequestedOpenDrawer(),
        RequestedClose: () => ParticleMessage.RequestedCloseDrawer(),
        Settled: () => undefined,
        Snapped: () => undefined
      },
      view: (drawer) =>
        h.div.children(
          Button(h, { element: DrawerTrigger(h, drawer), variant: "outline" }).children("Open chat drawer"),
          DrawerPopup(h, drawer, { class: "h-[calc(100dvh-3rem)]", showBar: true })?.children(
            DrawerHeader(h, drawer).children(DrawerTitle(h, drawer).children("Chat")),
            h.div.class("min-h-0 flex-1").children(
              DrawerPanel(h, drawer, {
                children: [
                  h.div.attr("aria-hidden", "true").class("flex flex-col gap-2").children(
                    Array.from({ length: 32 }, () => h.div.class("h-12 shrink-0 rounded-xl bg-muted"))
                  )
                ]
              })
            ),
            Composer(h, {
              class: "mx-3 mb-3",
              value: model.draft,
              onValueChange: (draft) => ParticleMessage.EditedDraft({ draft }),
              onSubmit: () => ParticleMessage.SubmittedDraft(),
              triggers: [
                { character: "@", items: people },
                { character: "/", items: actions }
              ],
              children: (composer) => [
                ComposerInput(h, composer, {
                  element: h.div.attr("aria-label", "Message"),
                  placeholder: "Write a message…"
                }),
                ComposerPopup(h, composer, {
                  children: [
                    ComposerList(h, composer, {
                      children: (item) => ComposerItem(h, composer, { value: item }).children(item.label)
                    })
                  ]
                }),
                ComposerActions(h).children(
                  ComposerActionGroup(h, { align: "end" }).children(
                    Button(h, { element: ComposerSubmit(h, composer), size: "icon" })
                      .attr("aria-label", "Send message")
                      .children(
                        Icon(h, "arrow-up", [["path", { d: "m5 12 7-7 7 7" }], ["path", { d: "M12 19V5" }]])
                      )
                  )
                )
              ]
            })
          )
        )
    })
})
