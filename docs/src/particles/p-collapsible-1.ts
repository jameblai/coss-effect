import { ChevronDownIcon } from "#lib/icons"
import { CollapsiblePanel, CollapsibleRoot, CollapsibleTrigger } from "#ui/collapsible"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Collapsible } from "effect/ui/kit"

const recoveryKeys = ["4829-1735-6621", "9182-6407-5532", "3051-7924-9018"]

const ParticleMessage = UiSchema.TaggedEnum({ ToggledRecoveryKeys: { open: Schema.Boolean } })

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: ParticleMessage
}).make({
  init: () => ({ open: false }),
  update: {
    ToggledRecoveryKeys: ($, { open }) => $.evolve({ open })
  },
  view: (h, model) =>
    Collapsible(h, {
      props: { open: model.open },
      onEmit: {
        Toggled: ({ open }) => ParticleMessage.ToggledRecoveryKeys({ open }),
        Settled: () => undefined
      },
      view: (collapsible) =>
        CollapsibleRoot(h, collapsible).children(
          CollapsibleTrigger(h, collapsible, {
            class: "inline-flex items-center gap-2 font-medium text-sm data-panel-open:[&_svg]:rotate-180"
          }).children("Show recovery keys", ChevronDownIcon(h).class("size-4")),
          CollapsiblePanel(h, collapsible)?.children(
            h.ul.class("flex flex-col gap-1 py-2 text-muted-foreground text-sm").children(
              recoveryKeys.map((key) => h.li.class("rounded-sm bg-muted px-2 py-1 font-mono").children(key))
            )
          )
        )
    })
})
