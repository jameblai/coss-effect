import { AccordionItemRoot, AccordionPanel, AccordionRoot, AccordionTrigger } from "#ui/accordion"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Accordion, AccordionItem } from "effect/ui/kit"

const questions = [
  {
    value: "item-1",
    title: "What is Effect UI?",
    content:
      "Effect UI is a frontend framework built on Effect, with unstyled components for design systems and web apps."
  },
  {
    value: "item-2",
    title: "How do I get started?",
    content: "Head to the \"Get Started\" guide in the docs. If you've used Effect before, you'll feel at home."
  },
  {
    value: "item-3",
    title: "Can I use it for my project?",
    content: "Of course! Effect UI is free and open source."
  }
]

const ParticleMessage = UiSchema.TaggedEnum({ ToggledQuestions: { open: Schema.Array(Schema.String) } })

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ open: Schema.Array(Schema.String) }),
  message: ParticleMessage
}).make({
  init: () => ({ open: [] }),
  update: {
    ToggledQuestions: ($, { open }) => $.evolve({ open })
  },
  view: (h, model) =>
    Accordion(h, {
      props: { value: model.open, multiple: true },
      onEmit: { Toggled: ({ value }) => ParticleMessage.ToggledQuestions({ open: value }) },
      view: (accordion) =>
        AccordionRoot(h, accordion, { class: "w-full" }).children(
          questions.map(({ content, title, value }) =>
            AccordionItem(h, {
              key: value,
              props: { value },
              view: (item) =>
                AccordionItemRoot(h, item).children(
                  AccordionTrigger(h, item).children(title),
                  AccordionPanel(h, item)?.children(content)
                )
            })
          )
        )
    })
})
