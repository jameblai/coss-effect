import { Button } from "#ui/button"
import {
  DialogClose,
  DialogFooter,
  DialogHeader,
  DialogPanel,
  DialogPopup,
  DialogTitle,
  DialogTrigger
} from "#ui/dialog"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Dialog } from "effect/ui/kit"

const ParticleMessage = UiSchema.TaggedEnum({
  RequestedOpenDialog: {},
  RequestedCloseDialog: {}
})

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({ open: Schema.Boolean }),
  message: ParticleMessage
}).make({
  init: () => ({ open: false }),
  update: {
    RequestedOpenDialog: ($) => $.evolve({ open: true }),
    RequestedCloseDialog: ($) => $.evolve({ open: false })
  },
  view: (h, model) =>
    Dialog(h, {
      props: { open: model.open },
      onEmit: {
        RequestedOpen: () => ParticleMessage.RequestedOpenDialog(),
        RequestedClose: () => ParticleMessage.RequestedCloseDialog(),
        Settled: () => undefined
      },
      view: (dialog) =>
        h.div.children(
          Button(h, { element: DialogTrigger(h, dialog), variant: "outline" }).children("Terms & Conditions"),
          DialogPopup(h, dialog, { class: "sm:max-w-md", showCloseButton: false })?.children(
            DialogHeader(h).children(DialogTitle(h, dialog).children("Terms & Conditions")),
            DialogPanel(h, {
              children: [
                h.div.class("flex flex-col gap-4 [&_strong]:font-semibold [&_strong]:text-foreground").children(
                  h.div.class("flex flex-col gap-1").children(
                    h.p.children(h.strong.children("Acceptance of Terms")),
                    h.p.children(
                      "By accessing and using this website, users agree to comply with and be bound by these Terms of Service. Users who do not agree with these terms should discontinue use of the website immediately."
                    )
                  ),
                  h.div.class("flex flex-col gap-1").children(
                    h.p.children(h.strong.children("User Account Responsibilities")),
                    h.p.children(
                      "Users are responsible for maintaining the confidentiality of their account credentials. Any activities occurring under a user's account are the sole responsibility of the account holder. Users must notify the website administrators immediately of any unauthorized account access."
                    )
                  ),
                  h.div.class("flex flex-col gap-1").children(
                    h.p.children(h.strong.children("Content Usage and Restrictions")),
                    h.p.children(
                      "The website and its original content are protected by intellectual property laws. Users may not reproduce, distribute, modify, create derivative works, or commercially exploit any content without explicit written permission from the website owners."
                    )
                  ),
                  h.div.class("flex flex-col gap-1").children(
                    h.p.children(h.strong.children("Limitation of Liability")),
                    h.p.children(
                      "The website provides content “as is” without any warranties. The website owners shall not be liable for direct, indirect, incidental, consequential, or punitive damages arising from user interactions with the platform."
                    )
                  ),
                  h.div.class("flex flex-col gap-1").children(
                    h.p.children(h.strong.children("User Conduct Guidelines")),
                    h.ul.class("list-disc pl-6").children(
                      h.li.children("Not upload harmful or malicious content"),
                      h.li.children("Respect the rights of other users"),
                      h.li.children("Avoid activities that could disrupt website functionality"),
                      h.li.children("Comply with applicable local and international laws")
                    )
                  ),
                  h.div.class("flex flex-col gap-1").children(
                    h.p.children(h.strong.children("Modifications to Terms")),
                    h.p.children(
                      "The website reserves the right to modify these terms at any time. Continued use of the website after changes constitutes acceptance of the new terms."
                    )
                  ),
                  h.div.class("flex flex-col gap-1").children(
                    h.p.children(h.strong.children("Termination Clause")),
                    h.p.children(
                      "The website may terminate or suspend user access without prior notice for violations of these terms or for any other reason deemed appropriate by the administration."
                    )
                  ),
                  h.div.class("flex flex-col gap-1").children(
                    h.p.children(h.strong.children("Governing Law")),
                    h.p.children(
                      "These terms are governed by the laws of the jurisdiction where the website is primarily operated, without regard to conflict of law principles."
                    )
                  )
                )
              ]
            }),
            DialogFooter(h).children(
              Button(h, { element: DialogClose(h, dialog), variant: "ghost" }).children("Cancel"),
              Button(h, { element: DialogClose(h, dialog) }).children("I agree")
            )
          )
        )
    })
})
