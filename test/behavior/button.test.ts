import { Button } from "#ui/button"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { afterEach, describe, expect, it } from "vitest"
import { userEvent } from "vitest/browser"
import { mount, type Mounted } from "../support/mount.ts"

const Message = UiSchema.TaggedEnum({
  PressedSave: {},
  PressedButton: { name: Schema.String },
  SubmittedForm: { name: Schema.String }
})

const Example = Html.component({
  name: "Example",
  props: Schema.Struct({ loading: Schema.optional(Schema.Boolean) }),
  model: Schema.Struct({ saving: Schema.Boolean, log: Schema.Array(Schema.String) }),
  message: Message
}).make({
  init: () => ({ saving: false, log: [] }),
  update: {
    PressedSave: ($) => $.evolve({ saving: true, log: (log) => [...log, "saving"] }),
    PressedButton: ($, { name }) => $.evolve({ log: (log) => [...log, name] }),
    SubmittedForm: ($, { name }) => $.evolve({ log: (log) => [...log, `submitted ${name}`] })
  },
  view: (h, model) => {
    const press = (name: string) => Message.PressedButton({ name })
    return h.div.children(
      Button(h, { onPress: press("save") }).id("save").children("Save"),
      Button(h, { props: { disabled: true }, onPress: press("disabled") }).id("disabled").children("Disabled"),
      Button(h, { loading: true, onPress: press("loading") }).id("loading").children("Loading"),
      Button(h, { element: h.a.attr("href", "#docs"), onPress: press("link") }).id("link").children("Docs"),
      Button(h, {
        loading: model.saving,
        onPress: Message.PressedSave(),
        props: { focusableWhenDisabled: true }
      }).id("busy").children("Save"),
      Button(h, {
        onPress: press("focusable"),
        props: { disabled: true, focusableWhenDisabled: true }
      }).id("focusable").children("Disabled"),
      h.form.on("submit", Message.SubmittedForm({ name: "form" }), { preventDefault: true }).children(
        Button(h).id("plain").children("Plain"),
        Button(h, { props: { type: "submit" } }).id("option").children("Submit"),
        Button(h, { element: h.button.attr("type", "submit") }).id("element").children("Submit")
      ),
      h.output.children(model.log.join(","))
    )
  }
})

describe("button", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
    history.replaceState(null, "", location.pathname + location.search)
  })

  const byId = (id: string) => document.querySelector<HTMLElement>(`#${id}`)!
  const log = () => document.querySelector("output")!.textContent

  it("sends its message for a click, Enter and Space", async () => {
    mounted = await mount(Example)
    await userEvent.click(byId("save"))
    await expect.poll(log).toBe("save")
    byId("save").focus()
    await userEvent.keyboard("{Enter}")
    await expect.poll(log).toBe("save,save")
    await userEvent.keyboard(" ")
    await expect.poll(log).toBe("save,save,save")
  })

  it("sends nothing while disabled or loading, and takes no focus", async () => {
    mounted = await mount(Example)
    for (const id of ["disabled", "loading"]) {
      expect(getComputedStyle(byId(id)).pointerEvents).toBe("none")
      byId(id).focus()
      expect(document.activeElement).not.toBe(byId(id))
      byId(id).click()
    }
    const spinner = byId("loading").querySelector("[data-slot=button-loading-indicator]")!
    expect(spinner.getBoundingClientRect().width).toBeGreaterThan(0)
    // A press that is heard, after the ones that aren't.
    await userEvent.click(byId("save"))
    await expect.poll(log).toBe("save")
  })

  it("keeps the focus and sends nothing while disabled, with `focusableWhenDisabled`", async () => {
    mounted = await mount(Example)
    byId("busy").focus()
    await userEvent.keyboard("{Enter}")
    await expect.poll(log).toBe("saving")
    expect(byId("busy").getAttribute("aria-disabled")).toBe("true")
    expect(byId("busy").querySelector("[data-slot=button-loading-indicator]")).not.toBeNull()
    expect(document.activeElement).toBe(byId("busy"))
    await userEvent.keyboard("{Enter}")
    await userEvent.keyboard("{Tab}")
    expect(document.activeElement).toBe(byId("focusable"))
    await userEvent.keyboard("{Enter}")
    byId("focusable").click()
    // A press that is heard, after the ones that aren't.
    await userEvent.click(byId("save"))
    await expect.poll(log).toBe("saving,save")
  })

  it("as a link is followed, and sends its message", async () => {
    mounted = await mount(Example)
    await userEvent.click(byId("link"))
    await expect.poll(log).toBe("link")
    expect(location.hash).toBe("#docs")
  })

  it("submits its form when its type says so, in its props or on its element", async () => {
    mounted = await mount(Example)
    await userEvent.click(byId("plain"))
    await userEvent.click(byId("option"))
    await expect.poll(log).toBe("submitted form")
    await userEvent.click(byId("element"))
    await expect.poll(log).toBe("submitted form,submitted form")
  })

  it("fades its focus ring in", async () => {
    mounted = await mount(Example, {}, { motion: true })
    const ran: Array<string> = []
    byId("save").addEventListener("transitionrun", (event) => ran.push(event.propertyName))
    await userEvent.keyboard("{Tab}")
    expect(document.activeElement).toBe(byId("save"))
    await expect.poll(() => ran).toContain("box-shadow")
  })
})
