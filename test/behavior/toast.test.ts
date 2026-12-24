import { Deferred, Effect, Layer, Schema, Stream } from "effect"
import { Command, Component, UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Dialog } from "effect/ui/kit"
import { afterEach, describe, expect, it, vi } from "vitest"
import { userEvent } from "vitest/browser"
import { DialogPopup, DialogTitle } from "#ui/dialog"
import {
  AnchoredToastProvider,
  AnchoredToastsRelay,
  anchoredToastManager,
  ToastData,
  ToastProvider,
  type ToastPosition,
  toastManager,
  Toasts,
  ToastsRelay
} from "#ui/toast"
import { mount, type Mounted } from "../support/mount.ts"

const Message = UiSchema.TaggedEnum({
  ClickedNotify: {},
  ClickedClose: {},
  ClickedArchive: {},
  PressedUndo: {},
  ClickedLoad: {},
  CompletedLoad: {},
  ClickedCopy: {},
  ClickedOpenDialog: {}
})

let report = Deferred.makeUnsafe<string, string>()

class LoadReport extends Command.Service<LoadReport>()("test/LoadReport", { args: {}, success: Message }) {
  static readonly layer = this.toLayer(
    Effect.gen(function*() {
      const toasts = yield* Toasts
      return () =>
        toasts.promise("report", Deferred.await(report), {
          loading: { title: "Loading…", description: "The report is loading." },
          success: (data) => ({ title: "Report ready", description: data }),
          error: (reason) => ({ title: "Something went wrong", description: reason })
        }).pipe(Effect.ignore, Effect.as(Message.CompletedLoad()))
    })
  )
}

const Page = Html.component({
  name: "Page",
  props: Schema.Struct({ toast: ToastData, separate: Schema.Boolean }),
  model: Schema.Struct({ sent: Schema.Number, dialog: Schema.Boolean }),
  message: Message,
  reads: {
    toasts: {
      provider: toastManager,
      onChange: ({ action }) => action?.id === "archived" ? Message.PressedUndo() : undefined
    }
  }
}).make({
  init: () => ({ sent: 0, dialog: false }),
  update: {
    ClickedNotify: ($) =>
      $.evolve({ sent: $.model.sent + 1 }).send(toastManager, {
        _tag: "RequestedAdd",
        toast: $.props.separate
          ? { ...$.props.toast, id: `toast-${$.model.sent + 1}`, title: `Toast ${$.model.sent + 1} created` }
          : $.props.toast
      }),
    ClickedClose: ($) => $.send(toastManager, { _tag: "RequestedClose", id: $.props.toast.id }),
    ClickedArchive: ($) =>
      $.send(toastManager, {
        _tag: "RequestedAdd",
        toast: { id: "archived", title: "Note archived", actionProps: { children: "Undo" } }
      }),
    PressedUndo: ($) =>
      $.send(toastManager, { _tag: "RequestedClose", id: "archived" })
        .send(toastManager, { _tag: "RequestedAdd", toast: { id: "undone", title: "Action undone", type: "info" } }),
    ClickedLoad: ($) => $.run(LoadReport.make({})),
    CompletedLoad: ($) => $.model,
    ClickedCopy: ($) =>
      $.send(anchoredToastManager, {
        _tag: "RequestedAdd",
        toast: {
          id: "copied",
          title: "Copied!",
          data: { tooltipStyle: true },
          positionerProps: { anchor: "copy", sideOffset: 6 }
        }
      }),
    ClickedOpenDialog: ($) => $.evolve({ dialog: true })
  },
  view: (h, model) =>
    h.div.class("flex h-[1600px] items-start justify-center gap-2 pt-72").children(
      h.button.id("notify").on("click", Message.ClickedNotify()).children("Notify"),
      h.button.id("close").on("click", Message.ClickedClose()).children("Close"),
      h.button.id("archive").on("click", Message.ClickedArchive()).children("Archive"),
      h.button.id("load").on("click", Message.ClickedLoad()).children("Load"),
      h.button.id("copy").on("click", Message.ClickedCopy()).children("Copy"),
      h.button.id("open-dialog").on("click", Message.ClickedOpenDialog()).children("Open"),
      Dialog(h, {
        props: { open: model.dialog },
        onEmit: { RequestedOpen: () => undefined, RequestedClose: () => undefined, Settled: () => undefined },
        view: (dialog) => h.div(DialogPopup(h, dialog)?.children(DialogTitle(h, dialog).children("Settings")))
      })
    )
})

const ShellMessage = UiSchema.TaggedEnum({ DismissedToast: { id: Schema.String } })

const Shell = Html.component({
  name: "Shell",
  props: Schema.Struct({
    timeout: Schema.Number,
    position: Schema.String,
    toast: ToastData,
    separate: Schema.Boolean
  }),
  model: Schema.Struct({ dismissed: Schema.Array(Schema.String) }),
  message: ShellMessage
}).make({
  init: () => ({ dismissed: [] }),
  update: ($, { id }) => $.evolve({ dismissed: [...$.model.dismissed, id] }),
  view: (h, model) =>
    h.div(
      h.output(model.dismissed.join(",")),
      ToastProvider(h, {
        timeout: h.props.timeout,
        position: h.props.position as ToastPosition,
        onDismissed: (id) => ShellMessage.DismissedToast({ id }),
        children: [
          ToastsRelay(h, {}),
          AnchoredToastProvider(h, {
            timeout: h.props.timeout,
            children: [Page(h, { props: { toast: h.props.toast, separate: h.props.separate } })]
          })
        ]
      })
    )
}).pipe(Component.provide(LoadReport.layer.pipe(Layer.provideMerge(Toasts.layer))))

const saved: ToastData = { id: "saved", title: "Saved", description: "Your draft was updated.", type: "success" }

/** Waits for a condition, as long as a busy machine may need. */
const waitFor = (assertion: () => void, options: { readonly timeout: number } = { timeout: 5000 }) =>
  vi.waitFor(assertion, options)

describe("toast", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
    window.scrollTo(0, 0)
    report = Deferred.makeUnsafe()
  })

  const show = async (
    options: { timeout?: number; position?: ToastPosition; separate?: boolean; toast?: ToastData; motion?: boolean } = {}
  ) => {
    // The pointer rests where no toast shows.
    await userEvent.hover(document.documentElement, { position: { x: 640, y: 200 } })
    mounted = await mount(Shell, {
      timeout: options.timeout ?? 0,
      position: options.position ?? "bottom-right",
      separate: options.separate ?? false,
      toast: options.toast ?? saved
    }, { motion: options.motion })
  }

  const button = (id: string) => document.getElementById(id)!
  const press = (id: string) => userEvent.click(button(id))
  const stack = () => Array.from(document.querySelectorAll<HTMLElement>("[data-slot=toast-viewport] > [data-position]"))
  const titles = () => stack().map((toast) => toast.querySelector("[data-slot=toast-title]")?.textContent)
  const dismissed = () => document.querySelector("output")!.textContent
  /** Whether an element that matches was on the page, if only between two frames. */
  const watchFor = (selector: string) => {
    let shown = document.querySelector(selector) !== null
    const observer = new MutationObserver(() => {
      shown ||= document.querySelector(selector) !== null
    })
    observer.observe(document.body, { subtree: true, childList: true, attributes: true })
    return { shown: () => shown, stop: () => observer.disconnect() }
  }
  const popup = () => document.querySelector<HTMLElement>("[data-slot=toast-popup]")

  it("shows a toast in its corner, updates it in place and closes it", async () => {
    // A closing toast waits for its replay animation, which a test without motion pauses.
    await show({ motion: true })
    await press("notify")
    await waitFor(() => expect(titles()).toEqual(["Saved"]))
    const toast = stack()[0]!
    await waitFor(() => {
      const box = toast.getBoundingClientRect()
      expect(box.width).toBe(360)
      expect(box.right).toBe(document.documentElement.clientWidth - 32)
      expect(box.bottom).toBe(window.innerHeight - 32)
    })
    expect(toast.className).not.toContain("animate-toast")

    await press("notify")
    await waitFor(() => expect(toast.className).toContain("animate-toast-success-odd"))
    await press("notify")
    await waitFor(() => expect(toast.className).toContain("animate-toast-success-even"))
    expect(stack()).toEqual([toast])

    await press("close")
    await waitFor(() => expect(stack()).toHaveLength(0))
    // The app closed it itself.
    expect(dismissed()).toBe("")

    // A toast that comes back is a new one: it doesn't replay.
    await press("notify")
    await waitFor(() => expect(stack()).toHaveLength(1))
    expect(stack()[0]!.className).not.toContain("animate-toast")
  })

  it("stacks three toasts, hides older ones, and fans out under the pointer", async () => {
    await show({ separate: true })
    for (let index = 1; index <= 4; index++) {
      await press("notify")
      await waitFor(() => expect(stack()).toHaveLength(index))
    }
    expect(titles()).toEqual(["Toast 4 created", "Toast 3 created", "Toast 2 created", "Toast 1 created"])
    await waitFor(() => {
      expect(stack().map((toast) => toast.hasAttribute("data-limited"))).toEqual([false, false, false, true])
      expect(getComputedStyle(stack()[3]!).opacity).toBe("0")
      const [front, second] = stack().map((toast) => toast.getBoundingClientRect())
      // The second peeks 12px out behind the first, a tenth smaller.
      expect(front!.top - second!.top).toBeCloseTo(12, 0)
      expect(second!.width).toBeCloseTo(front!.width * 0.9, 0)
    })

    await userEvent.hover(stack()[0]!)
    await waitFor(() => expect(stack()[1]!.hasAttribute("data-expanded")).toBe(true))
    await waitFor(() => {
      const boxes = stack().map((toast) => toast.getBoundingClientRect())
      expect(boxes[1]!.width).toBe(360)
      expect(boxes[0]!.top - boxes[1]!.bottom).toBeCloseTo(12, 0)
      expect(boxes[1]!.top - boxes[2]!.bottom).toBeCloseTo(12, 0)
    })

    await userEvent.hover(button("notify"))
    await waitFor(() => expect(stack()[1]!.hasAttribute("data-expanded")).toBe(false))
  })

  it("closes on its own, not while the pointer is on it", async () => {
    // Long enough for the pointer to get there first on a busy machine.
    await show({ timeout: 2500 })
    await press("notify")
    await waitFor(() => expect(stack()).toHaveLength(1))
    await userEvent.hover(stack()[0]!)
    await waitFor(() => expect(stack()[0]!.hasAttribute("data-expanded")).toBe(true))
    // An anchored toast with the same time to live, posted after it, comes and goes.
    const copied = watchFor("[data-slot=toast-popup]")
    button("copy").click()
    await waitFor(() => expect(copied.shown()).toBe(true))
    await waitFor(() => expect(popup()).toBeNull(), { timeout: 8000 })
    copied.stop()
    expect(stack()).toHaveLength(1)
    expect(dismissed()).toBe("")
    await userEvent.hover(button("notify"))
    await waitFor(() => expect(stack()).toHaveLength(0), { timeout: 8000 })
    await waitFor(() => expect(dismissed()).toBe("saved"))
  }, 30_000)

  it("F6 reaches the toasts, Escape closes the focused one", async () => {
    await show({ separate: true })
    await press("notify")
    await press("notify")
    await waitFor(() => expect(stack()).toHaveLength(2))
    await userEvent.keyboard("{F6}")
    await waitFor(() => expect(document.activeElement?.getAttribute("data-slot")).toBe("toast-viewport"))
    await waitFor(() => expect(stack()[0]!.hasAttribute("data-expanded")).toBe(true))
    await userEvent.tab()
    await waitFor(() => expect(document.activeElement).toBe(stack()[0]))
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(titles()).toEqual(["Toast 1 created"]))
    await waitFor(() => expect(dismissed()).toBe("toast-2"))
  })

  it("the action button answers the component that posted the toast", async () => {
    await show()
    await press("archive")
    await waitFor(() => expect(titles()).toEqual(["Note archived"]))
    await userEvent.click(document.querySelector("[data-slot=toast-action]")!)
    await waitFor(() => expect(titles()).toEqual(["Action undone"]))
    expect(document.querySelector("[data-slot=toast-action]")).toBeNull()

    // The same toast again, and the same press again.
    await press("archive")
    await waitFor(() => expect(titles()).toContain("Note archived"))
    await userEvent.click(document.querySelector("[data-slot=toast-action]")!)
    await waitFor(() => expect(titles()).toEqual(["Action undone"]))
  })

  it("the service follows an effect with one toast, to its success or its error", async () => {
    for (const outcome of ["success", "error"] as const) {
      report = Deferred.makeUnsafe()
      await show()
      await press("load")
      await waitFor(() => expect(titles()).toEqual(["Loading…"]))
      const toast = stack()[0]!
      expect(toast.getAttribute("data-type")).toBe("loading")
      Effect.runSync(outcome === "success" ? Deferred.succeed(report, "3 pages") : Deferred.fail(report, "Try again."))
      await waitFor(() => expect(titles()).toEqual([outcome === "success" ? "Report ready" : "Something went wrong"]))
      expect(stack()).toEqual([toast])
      expect(toast.getAttribute("data-type")).toBe(outcome)
      expect(toast.textContent).toContain(outcome === "success" ? "3 pages" : "Try again.")
      await mounted!.unmount()
    }
  })

  it("the service posts in order, and closes the toast of an effect with no result", async () => {
    const text = { loading: { title: "Loading…" }, success: () => ({}), error: () => ({}) }
    const posted = await Effect.runPromise(
      Effect.gen(function*() {
        const toasts = yield* Toasts
        yield* toasts.add({ id: "a", title: "One" })
        yield* toasts.update({ id: "a", title: "Two" })
        yield* toasts.close("a")
        yield* Effect.exit(toasts.promise("cut", Effect.interrupt, text))
        yield* Effect.exit(toasts.promise("crashed", Effect.die("no"), text))
        return yield* toasts.requests.pipe(Stream.take(7), Stream.runCollect)
      }).pipe(Effect.provide(Toasts.layer))
    )
    expect(posted).toEqual([
      { _tag: "RequestedAdd", toast: { id: "a", title: "One" } },
      { _tag: "RequestedUpdate", id: "a", title: "Two" },
      { _tag: "RequestedClose", id: "a" },
      { _tag: "RequestedAdd", toast: { id: "cut", title: "Loading…", type: "loading" } },
      { _tag: "RequestedClose", id: "cut" },
      { _tag: "RequestedAdd", toast: { id: "crashed", title: "Loading…", type: "loading" } },
      { _tag: "RequestedClose", id: "crashed" }
    ])
  })

  it("the service posts toasts next to an element, by themselves and behind an effect", async () => {
    const saved = Deferred.makeUnsafe<string>()
    class SaveDraft extends Command.Service<SaveDraft>()("test/SaveDraft", { args: {}, success: Message }) {
      static readonly layer = this.toLayer(
        Effect.gen(function*() {
          const { anchored } = yield* Toasts
          const next = { anchor: "save", side: "bottom" } as const
          return () =>
            anchored.promise("draft", Deferred.await(saved), {
              loading: { title: "Saving…", positionerProps: next },
              success: (title) => ({ title, positionerProps: next }),
              error: () => ({ title: "Not saved", positionerProps: next })
            }).pipe(Effect.as(Message.CompletedLoad()))
        })
      )
    }
    const Editor = Html.component({ name: "Editor", model: Schema.Null, message: Message }).make({
      init: () => null,
      update: ($, message) => message._tag === "ClickedLoad" ? $.run(SaveDraft.make({})) : $.model,
      view: (h) =>
        AnchoredToastProvider(h, {
          timeout: 0,
          children: [AnchoredToastsRelay(h, {}), h.button.id("save").on("click", Message.ClickedLoad()).children("Save")]
        })
    }).pipe(Component.provide(SaveDraft.layer.pipe(Layer.provideMerge(Toasts.layer))))
    mounted = await mount(Editor)
    await press("save")
    await waitFor(() => expect(popup()?.textContent).toBe("Saving…"))
    const shown = popup()!
    expect(shown.getAttribute("data-type")).toBe("loading")
    Effect.runSync(Deferred.succeed(saved, "Draft saved"))
    await waitFor(() => expect(popup()?.textContent).toBe("Draft saved"))
    expect(popup()).toBe(shown)
    await waitFor(() =>
      expect(shown.getBoundingClientRect().top).toBeCloseTo(button("save").getBoundingClientRect().bottom + 4, 0)
    )
  })

  const drag = async (toast: HTMLElement, by: { readonly x: number; readonly y: number }) => {
    const box = toast.getBoundingClientRect()
    const from = { x: Math.round(box.width - 60), y: Math.round(box.height / 2) }
    await userEvent.dragAndDrop(toast, document.documentElement, {
      sourcePosition: from,
      targetPosition: { x: box.left + from.x + by.x, y: box.top + from.y + by.y },
      force: true,
      steps: 5
    })
  }

  for (
    const [position, by, against] of [
      ["bottom-right", { x: 60, y: 0 }, { x: -60, y: 0 }],
      ["top-left", { x: -60, y: 0 }, { x: 60, y: 0 }],
      ["top-center", { x: 0, y: -45 }, { x: 60, y: 0 }],
      ["bottom-center", { x: 0, y: 45 }, { x: 0, y: -60 }]
    ] as const
  ) {
    it(`${position}: a swipe towards its edge closes the toast, another way puts it back`, async () => {
      await show({ position })
      await press("notify")
      await waitFor(() => {
        expect(stack()).toHaveLength(1)
        // Measured, so at its place.
        expect(stack()[0]!.style.getPropertyValue("--toast-height")).not.toBe("")
        expect(stack()[0]!.hasAttribute("data-starting-style")).toBe(false)
      })
      const place = stack()[0]!.getBoundingClientRect().toJSON()
      const comesBack = async () => {
        await waitFor(() => {
          expect(stack()[0]!.hasAttribute("data-swiping")).toBe(false)
          expect(stack()[0]!.getBoundingClientRect().toJSON()).toEqual(place)
        })
        await mounted!.settle()
        expect(stack()).toHaveLength(1)
        expect(stack()[0]!.hasAttribute("data-ending-style")).toBe(false)
        expect(dismissed()).toBe("")
      }
      await drag(stack()[0]!, against)
      await comesBack()
      // Too short to count, however fast.
      await drag(stack()[0]!, { x: by.x / 3, y: by.y / 3 })
      await comesBack()
      await drag(stack()[0]!, by)
      await waitFor(() => expect(stack()).toHaveLength(0))
      await waitFor(() => expect(dismissed()).toBe("saved"))
    })
  }

  it("an anchored toast sits above its element and follows it", async () => {
    await show()
    await press("copy")
    await waitFor(() => expect(popup()?.textContent).toBe("Copied!"))
    const check = () => {
      const box = popup()!.getBoundingClientRect()
      const anchor = button("copy").getBoundingClientRect()
      expect(box.bottom).toBeCloseTo(anchor.top - 6, 0)
      expect(Math.abs(box.left + box.width / 2 - (anchor.left + anchor.width / 2))).toBeLessThanOrEqual(1)
    }
    await waitFor(check)
    const before = popup()!.getBoundingClientRect().top
    window.scrollTo(0, 100)
    await waitFor(() => {
      expect(popup()!.getBoundingClientRect().top).toBeCloseTo(before - 100, 0)
      check()
    })
    // The stacked toasts are another list.
    expect(stack()).toHaveLength(0)

    // With no room above, it flips below.
    window.scrollTo(0, button("copy").getBoundingClientRect().top + window.scrollY - 10)
    await waitFor(() => {
      expect(popup()!.getBoundingClientRect().top).toBeCloseTo(button("copy").getBoundingClientRect().bottom + 6, 0)
      expect(document.querySelector("[data-slot=toast-positioner]")!.getAttribute("data-side")).toBe("bottom")
    })
  })

  it("an anchored toast closes on its own", async () => {
    await show({ timeout: 300 })
    const copied = watchFor("[data-slot=toast-popup]")
    await press("copy")
    await userEvent.hover(button("notify"))
    await waitFor(() => expect(copied.shown()).toBe(true))
    await waitFor(() => expect(popup()).toBeNull(), { timeout: 8000 })
    copied.stop()
  })

  it("shows above an open dialog, and its button can be pressed there", async () => {
    await show()
    await press("archive")
    await waitFor(() => expect(stack()).toHaveLength(1))
    await press("open-dialog")
    await waitFor(() => expect(document.querySelector("[data-slot=dialog-popup]")).not.toBeNull())
    const action = document.querySelector("[data-slot=toast-action]")!
    await waitFor(() => {
      const box = action.getBoundingClientRect()
      expect(document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)).toBe(action)
    })
    await userEvent.click(action)
    await waitFor(() => expect(titles()).toEqual(["Action undone"]))
    expect(document.querySelector("[data-slot=dialog-popup]")).not.toBeNull()
  })

  interface Look {
    readonly left: number
    readonly top: number
    readonly opacity: number
    readonly scale: string
  }

  /** What an element looks like at the start, halfway and at the end of each transition of a property, read as it starts. */
  const watchTransitions = (selector: string, property: string) => {
    const seen: Array<{ ending: boolean; looks: readonly [Look, Look, Look] }> = []
    const known = new WeakSet<Animation>()
    const observer = new MutationObserver(() => {
      for (const element of document.querySelectorAll<HTMLElement>(selector)) {
        for (const animation of element.getAnimations()) {
          if (!(animation instanceof CSSTransition) || animation.transitionProperty !== property || known.has(animation)) {
            continue
          }
          known.add(animation)
          const duration = Number(animation.effect!.getComputedTiming().duration)
          const lookAt = (part: number): Look => {
            animation.currentTime = duration * part
            const { left, top } = element.getBoundingClientRect()
            const { opacity, scale } = getComputedStyle(element)
            return { left, top, opacity: Number(opacity), scale }
          }
          seen.push({
            ending: element.hasAttribute("data-ending-style"),
            looks: [lookAt(0), lookAt(property === "transform" ? 0.1 : 0.5), lookAt(0.999)]
          })
        }
      }
    })
    observer.observe(document.body, { subtree: true, childList: true, attributes: true })
    return {
      stop: () => observer.disconnect(),
      entering: () => seen.filter(({ ending }) => !ending).map(({ looks }) => looks),
      leaving: () => seen.filter(({ ending }) => ending).map(({ looks }) => looks)
    }
  }

  const root = "[data-slot=toast-viewport] > [data-position]"

  it("slides in from beyond the edge and out again, then leaves the page", async () => {
    await show({ motion: true })
    const starting = watchFor(`${root}[data-starting-style]`)
    const slides = watchTransitions(root, "transform")
    const fades = watchTransitions(root, "opacity")
    await press("notify")
    await waitFor(() => expect(stack()).toHaveLength(1))
    const resting = window.innerHeight - 32 - stack()[0]!.offsetHeight
    await waitFor(() => {
      expect(stack()[0]!.getBoundingClientRect().top).toBe(resting)
      expect(stack()[0]!.getAnimations()).toHaveLength(0)
    })
    starting.stop()
    expect(starting.shown()).toBe(true)
    // It starts below the screen's edge and passes through what lies between.
    expect(slides.entering()).toHaveLength(1)
    const [below, between, arrived] = slides.entering()[0]!
    expect(below.top).toBeGreaterThanOrEqual(window.innerHeight)
    expect(between.top).toBeGreaterThan(resting + 1)
    expect(between.top).toBeLessThan(below.top - 1)
    expect(arrived.top).toBeCloseTo(resting, 0)

    await press("close")
    await waitFor(() => expect(stack()).toHaveLength(0))
    slides.stop()
    fades.stop()
    expect(slides.leaving()).toHaveLength(1)
    const [still, leaving, gone] = slides.leaving()[0]!
    expect(still.top).toBeCloseTo(resting, 0)
    expect(leaving.top).toBeGreaterThan(resting + 1)
    expect(gone.top).toBeCloseTo(below.top, 0)
    expect(fades.leaving()).toHaveLength(1)
    const [solid, faded] = fades.leaving()[0]!
    expect(solid.opacity).toBe(1)
    expect(faded.opacity).toBeGreaterThan(0)
    expect(faded.opacity).toBeLessThan(1)
  })

  it("a swiped toast leaves the way it was swiped", async () => {
    await show({ motion: true })
    await press("notify")
    await waitFor(() => {
      expect(stack()).toHaveLength(1)
      expect(stack()[0]!.hasAttribute("data-starting-style")).toBe(false)
      expect(stack()[0]!.getAnimations()).toHaveLength(0)
    })
    const toast = stack()[0]!
    const { left, top } = toast.getBoundingClientRect()
    const slides = watchTransitions(root, "transform")
    await drag(toast, { x: 60, y: 0 })
    await waitFor(() => expect(toast.getAttribute("data-swipe-direction")).toBe("right"))
    await waitFor(() => expect(stack()).toHaveLength(0))
    slides.stop()
    expect(slides.leaving()).toHaveLength(1)
    const [released, , gone] = slides.leaving()[0]!
    // A pixel of the drag tells which way it goes.
    expect(Math.abs(released.left - (left + 60))).toBeLessThanOrEqual(1)
    expect(gone.left).toBeGreaterThan(window.innerWidth)
    expect(gone.top).toBeCloseTo(top, 0)
  })

  it("an anchored toast fades and scales in and out", async () => {
    await show({ motion: true })
    const starting = watchFor("[data-slot=toast-popup][data-starting-style]")
    const fades = watchTransitions("[data-slot=toast-popup]", "opacity")
    const scales = watchTransitions("[data-slot=toast-popup]", "scale")
    await press("copy")
    await waitFor(() => {
      expect(popup()?.hasAttribute("data-starting-style")).toBe(false)
      expect(popup()!.getAnimations()).toHaveLength(0)
      expect(getComputedStyle(popup()!).opacity).toBe("1")
    })
    starting.stop()
    expect(starting.shown()).toBe(true)

    popup()!.focus()
    await userEvent.keyboard("{Escape}")
    await waitFor(() => expect(popup()).toBeNull())
    fades.stop()
    scales.stop()
    for (const [clear, half, solid] of [fades.entering()[0]!, [...fades.leaving()[0]!].reverse()]) {
      expect(clear!.opacity).toBeLessThan(0.05)
      expect(half!.opacity).toBeGreaterThan(0.05)
      expect(half!.opacity).toBeLessThan(0.95)
      expect(solid!.opacity).toBeGreaterThan(0.95)
    }
    for (const [small, , full] of [scales.entering()[0]!, [...scales.leaving()[0]!].reverse()]) {
      expect(Number(small!.scale)).toBeCloseTo(0.98, 2)
      expect(full!.scale === "none" ? 1 : Number(full!.scale)).toBeCloseTo(1, 2)
    }
  })
})
