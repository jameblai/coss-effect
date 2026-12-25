import { Button } from "#ui/button"
import { Effect, Schema } from "effect"
import { Command, Component, UiSchema } from "effect/ui"
import { Html, HtmlSubscription } from "effect/ui/html"
import { LayerMask01Icon } from "../lib/icons.ts"

const storageKey = "theme"

const ModeSwitcherMessage = UiSchema.TaggedEnum({
  ClickedSwitch: {},
  ChangedSystemTheme: { dark: Schema.Boolean }
})

/** Shows a theme without the transitions of the colours it changes. */
const showTheme = (dark: boolean): void => {
  const root = document.documentElement
  if (root.classList.contains("dark") === dark) return
  const still = document.createElement("style")
  still.textContent = "*,*::before,*::after{transition:none!important}"
  document.head.append(still)
  root.classList.toggle("dark", dark)
  root.classList.toggle("light", !dark)
  root.style.colorScheme = dark ? "dark" : "light"
  // Reading a style applies the ones above before the transitions come back.
  void getComputedStyle(document.body).opacity
  still.remove()
}

const SwitchTheme = Command.make("SwitchTheme", {}, () =>
  Effect.sync(() => {
    const dark = !document.documentElement.classList.contains("dark")
    showTheme(dark)
    try {
      localStorage.setItem(storageKey, dark ? "dark" : "light")
    } catch {
      // Without storage the choice lasts for this visit.
    }
  }).pipe(Effect.as(Component.noop)))

const FollowSystemTheme = Command.make(
  "FollowSystemTheme",
  { args: { dark: Schema.Boolean } },
  ({ dark }) =>
    Effect.sync(() => {
      let chosen: string | null = null
      try {
        chosen = localStorage.getItem(storageKey)
      } catch {
        // Without storage nothing was chosen.
      }
      if (chosen === null) showTheme(dark)
    }).pipe(Effect.as(Component.noop))
)

/** The button that switches between light and dark. Until it is pressed, the site follows the system. */
export const ModeSwitcher = Html.component({
  name: "ModeSwitcher",
  model: Schema.Struct({}),
  message: ModeSwitcherMessage
}).make({
  init: () => ({}),
  update: {
    ClickedSwitch: ($) => $.run(SwitchTheme.make()),
    ChangedSystemTheme: ($, { dark }) => $.run(FollowSystemTheme.make({ dark }))
  },
  subscriptions: () => [
    HtmlSubscription.onMediaQuery(
      "(prefers-color-scheme: dark)",
      (dark) => ModeSwitcherMessage.ChangedSystemTheme({ dark })
    )
  ],
  view: (h) =>
    Button(h, {
      class: "relative size-8",
      element: h.button.attr("title", "Toggle theme"),
      onPress: ModeSwitcherMessage.ClickedSwitch(),
      size: "icon",
      variant: "ghost"
    }).children(
      LayerMask01Icon(h, { class: "size-4 -rotate-45" }),
      h.span.class("sr-only").children("Toggle theme")
    )
})
