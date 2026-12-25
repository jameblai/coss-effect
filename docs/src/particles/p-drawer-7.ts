import { Button } from "#ui/button"
import {
  DrawerClose,
  drawerDefaults,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerPanel,
  DrawerPopup,
  DrawerTitle,
  DrawerTrigger
} from "#ui/drawer"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Drawer } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({
  RequestedOpenStep: { step: Schema.Number },
  RequestedCloseStep: { step: Schema.Number }
})

export const Particle = Html.component({
  name: "Particle",
  // The step on top: the drawers of the ones before it are open under it.
  model: Schema.Struct({ step: Schema.Number }),
  message: ParticleMessage
}).make({
  init: () => ({ step: 0 }),
  update: {
    RequestedOpenStep: ($, { step }) => $.evolve({ step }),
    RequestedCloseStep: ($, { step }) => $.evolve({ step: step - 1 })
  },
  view: (h, model) => {
    const drawerOf = (step: number) => ({
      key: `step-${step}`,
      props: { ...drawerDefaults(), open: model.step >= step },
      onEmit: {
        RequestedOpen: () => ParticleMessage.RequestedOpenStep({ step }),
        RequestedClose: () => ParticleMessage.RequestedCloseStep({ step }),
        Settled: () => undefined,
        Snapped: () => undefined
      }
    })
    return Drawer(h, {
      ...drawerOf(1),
      view: (first) =>
        h.div.children(
          Button(h, { element: DrawerTrigger(h, first), variant: "outline" }).children("Nested drawers"),
          DrawerPopup(h, first, { showBar: true })?.children(
            DrawerHeader(h, first, { class: "text-center" }).children(
              DrawerTitle(h, first).children("First step"),
              DrawerDescription(h, first).children(
                "This is the first step. Tap the button below to continue to the next screen."
              )
            ),
            // Around the footer, so that the trigger is the footer's own child.
            Drawer(h, {
              ...drawerOf(2),
              view: (second) =>
                DrawerFooter(h, first, { class: "justify-center sm:justify-center", variant: "bare" }).children(
                  Button(h, { element: DrawerClose(h, first), variant: "ghost" }).children("Cancel"),
                  Button(h, { element: DrawerTrigger(h, second), variant: "outline" }).children("Continue"),
                  DrawerPopup(h, second, { showBar: true })?.children(
                    DrawerHeader(h, second, { class: "text-center" }).children(
                      DrawerTitle(h, second).children("Second step"),
                      DrawerDescription(h, second).children(
                        "You've reached the second step. Tap the button below to continue to the next screen."
                      )
                    ),
                    DrawerPanel(h, second, {
                      key: "second-panel",
                      children: [
                        h.div.class("flex justify-center").children(
                          h.div.class("size-48 shrink-0 rounded-xl border bg-muted")
                        )
                      ]
                    }),
                    Drawer(h, {
                      ...drawerOf(3),
                      view: (third) =>
                        DrawerFooter(h, second, { class: "justify-center sm:justify-center", variant: "bare" })
                          .children(
                            Button(h, { element: DrawerClose(h, second), variant: "ghost" }).children("Back"),
                            Button(h, { element: DrawerTrigger(h, third), variant: "outline" }).children("Continue"),
                            DrawerPopup(h, third, { showBar: true })?.children(
                              DrawerHeader(h, third, { class: "text-center" }).children(
                                DrawerTitle(h, third).children("Third step"),
                                DrawerDescription(h, third).children(
                                  "You've reached the final step. You can close this drawer or go back."
                                )
                              ),
                              DrawerPanel(h, third, {
                                key: "third-panel",
                                children: [
                                  h.div.class("flex justify-center").children(
                                    h.div.class("size-32 shrink-0 rounded-full border bg-muted")
                                  )
                                ]
                              })
                            )
                          )
                    })
                  )
                )
            })
          )
        )
    })
  }
})
