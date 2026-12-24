import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { Drawer, DrawerSnapPoint, RadioGroup } from "effect/ui/kit"
import { afterEach, describe, expect, it, vi } from "vitest"
import { cdp, userEvent } from "vitest/browser"
import { Button } from "#ui/button"
import {
  DrawerBackdrop,
  DrawerClose,
  DrawerCreateHandle,
  drawerDefaults,
  DrawerFooter,
  DrawerHeader,
  DrawerMenu,
  DrawerMenuCheckboxItem,
  DrawerMenuItem,
  DrawerMenuRadioGroup,
  DrawerMenuRadioItem,
  DrawerMenuTrigger,
  DrawerPanel,
  DrawerPopup,
  DrawerPortal,
  DrawerSwipeArea,
  DrawerTitle,
  DrawerTrigger,
  DrawerViewport
} from "#ui/drawer"
import { mount, type Mounted } from "../support/mount.ts"

const Message = UiSchema.TaggedEnum({
  RequestedOpenSettings: {},
  RequestedCloseSettings: {},
  SnappedSettings: { snapPoint: DrawerSnapPoint },
  PressedAddRow: {}
})

const Position = Schema.Literals(["bottom", "top", "left", "right"])

const Settings = Html.component({
  name: "Settings",
  props: Schema.Struct({
    position: Position,
    snapPoints: Schema.optional(Schema.Array(DrawerSnapPoint)),
    focusPopup: Schema.optional(Schema.Boolean),
    keepMounted: Schema.optional(Schema.Boolean),
    tall: Schema.optional(Schema.Boolean),
    layersByHand: Schema.optional(Schema.Boolean),
    marksRowName: Schema.optional(Schema.Literals(["autofocus", "initialFocus"]))
  }),
  model: Schema.Struct({ open: Schema.Boolean, snapPoint: Schema.NullOr(DrawerSnapPoint), rows: Schema.Number }),
  message: Message
}).make({
  init: () => ({ open: false, snapPoint: null, rows: 1 }),
  update: {
    RequestedOpenSettings: ($) => $.evolve({ open: true }),
    RequestedCloseSettings: ($) => $.evolve({ open: false }),
    SnappedSettings: ($, { snapPoint }) => $.evolve({ snapPoint }),
    PressedAddRow: ($) => $.evolve({ rows: (rows) => rows + 1 })
  },
  view: (h, model) =>
    Drawer(h, {
      props: {
        open: model.open,
        keepMounted: h.props.keepMounted,
        snapPoint: model.snapPoint,
        snapPoints: h.props.snapPoints,
        ...drawerDefaults(h.props.position)
      },
      onEmit: {
        RequestedOpen: () => Message.RequestedOpenSettings(),
        RequestedClose: () => Message.RequestedCloseSettings(),
        Settled: () => undefined,
        Snapped: ({ snapPoint }) => Message.SnappedSettings({ snapPoint })
      },
      view: (drawer) => {
        const { focusPopup, layersByHand, marksRowName, position } = h.props
        const rowName = h.input.attrs({ "aria-label": "Row name", id: "row-name" })
        const content = [
          DrawerHeader(h, drawer).children(DrawerTitle(h, drawer).children("Settings")),
          DrawerPanel(h, drawer, {
            children: Array.from({ length: h.props.snapPoints === undefined && h.props.tall !== true ? model.rows : 40 }, () =>
              h.p.class("h-10").children("Selectable text"))
          }),
          DrawerFooter(h, drawer).children(
            Button(h, { onPress: Message.PressedAddRow() }).attr("id", "add").children("Add row"),
            marksRowName === "autofocus" && rowName.attr("autofocus", ""),
            marksRowName === "initialFocus" && drawer.initialFocus(rowName),
            Button(h, { element: DrawerClose(h, drawer), variant: "ghost" }).children("Cancel")
          )
        ]
        return h.div.class("flex h-96 items-center justify-center").children(
          DrawerSwipeArea(h, drawer),
          Button(h, { element: DrawerTrigger(h, drawer), variant: "outline" }).children("Open"),
          layersByHand === true
            ? DrawerPortal(h, drawer, { focusPopup })?.children(
              DrawerBackdrop(h, drawer),
              DrawerViewport(h, drawer, { position }).children(
                drawer.popup(h.div.class("row-start-2 flex max-h-full min-h-0 flex-col").attr("data-slot", "drawer-popup"))
                  .children(content)
              )
            )
            : DrawerPopup(h, drawer, { focusPopup, showBar: true, showCloseButton: true })?.children(content)
        )
      }
    })
})

const PlayerMessage = UiSchema.TaggedEnum({
  RequestedOpenActions: {},
  RequestedCloseActions: {},
  RequestedOpenPlaylists: {},
  RequestedClosePlaylists: {},
  ToggledShuffle: { checked: Schema.Boolean },
  ToggledSync: { checked: Schema.Boolean },
  PickedSort: { sort: Schema.String }
})

/** coss's responsive menu, with its nested drawer. */
const Player = Html.component({
  name: "Player",
  props: Schema.Struct({ nestedInside: Schema.optional(Schema.Boolean) }),
  model: Schema.Struct({
    actions: Schema.Boolean,
    playlists: Schema.Boolean,
    shuffle: Schema.Boolean,
    sync: Schema.Boolean,
    sort: Schema.String
  }),
  message: PlayerMessage
}).make({
  init: () => ({ actions: false, playlists: false, shuffle: false, sync: false, sort: "artist" }),
  update: {
    RequestedOpenActions: ($) => $.evolve({ actions: true }),
    RequestedCloseActions: ($) => $.evolve({ actions: false }),
    RequestedOpenPlaylists: ($) => $.evolve({ playlists: true }),
    RequestedClosePlaylists: ($) => $.evolve({ playlists: false }),
    ToggledShuffle: ($, { checked }) => $.evolve({ shuffle: checked }),
    ToggledSync: ($, { checked }) => $.evolve({ sync: checked }),
    PickedSort: ($, { sort }) => $.evolve({ sort })
  },
  view: (h, model) => {
    const playlists = Drawer(h, {
      key: "playlists",
      props: { id: "playlists", open: model.playlists, ...drawerDefaults() },
      onEmit: {
        RequestedOpen: () => PlayerMessage.RequestedOpenPlaylists(),
        RequestedClose: () => PlayerMessage.RequestedClosePlaylists(),
        Settled: () => undefined,
        Snapped: () => undefined
      },
      view: (playlists) =>
        h.div.children(
          DrawerPopup(h, playlists, { showBar: true })?.attr("aria-label", "Playlists").children(
            DrawerPanel(h, playlists, { children: [h.div.class("h-96").children("Rock")] })
          )
        )
    })
    return Drawer(h, {
      props: { open: model.actions, ...drawerDefaults() },
      onEmit: {
        RequestedOpen: () => PlayerMessage.RequestedOpenActions(),
        RequestedClose: () => PlayerMessage.RequestedCloseActions(),
        Settled: () => undefined,
        Snapped: () => undefined
      },
      view: (actions) =>
        h.div.children(
          DrawerTrigger(h, actions).children("Actions"),
          DrawerPopup(h, actions)?.attr("aria-label", "Actions").children(
            DrawerPanel(h, actions, {
              children: [
                DrawerMenu(h).children(
                  DrawerMenuItem(h, { element: DrawerClose(h, actions) }).children("Edit"),
                  DrawerMenuItem(h, { element: DrawerClose(h, actions), disabled: true }).children("Duplicate"),
                  DrawerMenuCheckboxItem(h, {
                    key: "shuffle",
                    props: { checked: model.shuffle },
                    onToggle: ({ checked }) => PlayerMessage.ToggledShuffle({ checked }),
                    children: ["Shuffle"]
                  }),
                  DrawerMenuCheckboxItem(h, {
                    key: "sync",
                    props: { checked: model.sync },
                    onToggle: ({ checked }) => PlayerMessage.ToggledSync({ checked }),
                    variant: "switch",
                    children: ["Sync"]
                  }),
                  RadioGroup(h, {
                    props: { value: model.sort, items: [{ value: "artist" }, { value: "album" }] },
                    onEmit: { Picked: ({ value }) => PlayerMessage.PickedSort({ sort: value }) },
                    view: (radioGroup) =>
                      DrawerMenuRadioGroup(h, radioGroup).children(
                        DrawerMenuRadioItem(h, radioGroup, { value: "artist", children: ["Artist"] }),
                        DrawerMenuRadioItem(h, radioGroup, { value: "album", children: ["Album"] })
                      )
                  }),
                  DrawerMenuTrigger(
                    h,
                    DrawerCreateHandle(h, {
                      id: "playlists",
                      open: model.playlists,
                      onPress: PlayerMessage.RequestedOpenPlaylists()
                    })
                  ).children("Add to Playlist")
                )
              ]
            }),
            h.props.nestedInside === true && playlists
          ),
          h.props.nestedInside !== true && playlists
        )
    })
  }
})

const labelled = (label: string) => document.querySelector<HTMLElement>(`[data-slot=drawer-popup][aria-label=${label}]`)

/** Waits for a condition. A loaded machine can take far longer than the transition it waits for. */
const until = <T>(check: () => T | Promise<T>): Promise<T> => vi.waitFor(check, { timeout: 8000 })

const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot=${name}]`)
const popup = () => slot("drawer-popup")
const frame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))

const opened = async () => {
  await until(() => {
    expect(popup()).not.toBeNull()
    expect(popup()!.hasAttribute("data-starting-style")).toBe(false)
  })
  // The popup rests: no transition of it is left, and its box is the same two frames in a row.
  let previous = -1
  await until(async () => {
    const box = popup()!.getBoundingClientRect()
    const now = box.x * 10_000 + box.y + box.height / 10_000
    const same = now === previous
    previous = now
    await frame()
    expect(popup()!.getAnimations()).toEqual([])
    expect(same).toBe(true)
  })
}
const open = async () => {
  await userEvent.click(slot("drawer-trigger")!)
  await opened()
}
const closed = () => until(() => expect(popup()).toBeNull())

type Point = readonly [x: number, y: number]

const centre = (element: Element): Point => {
  const box = element.getBoundingClientRect()
  return [box.x + box.width / 2, box.y + box.height / 2]
}

/** A trusted mouse drag, one step a frame. The button is let go once what `during` expects holds. */
const drag = async (from: Point, by: Point, options: { readonly steps?: number; readonly during?: () => void } = {}) => {
  const box = (window.frameElement as HTMLElement).getBoundingClientRect()
  const scale = box.width / window.innerWidth
  const send = (type: "mouseMoved" | "mousePressed" | "mouseReleased", x: number, y: number, buttons: number) =>
    cdp().send("Input.dispatchMouseEvent", {
      type,
      x: box.x + x * scale,
      y: box.y + y * scale,
      button: "left",
      buttons,
      clickCount: 1
    })
  const steps = options.steps ?? 6
  await send("mouseMoved", from[0], from[1], 0)
  await send("mousePressed", from[0], from[1], 1)
  for (let step = 1; step <= steps; step++) {
    await send("mouseMoved", from[0] + by[0] * step / steps, from[1] + by[1] * step / steps, 1)
    await frame()
  }
  if (options.during !== undefined) await until(options.during)
  await send("mouseReleased", from[0] + by[0], from[1] + by[1], 0)
}

describe("drawer", () => {
  let mounted: Mounted | undefined
  afterEach(async () => {
    await mounted?.unmount()
    mounted = undefined
  })

  it("opens from the trigger, and closes from its buttons, Escape and a press outside", async () => {
    mounted = await mount(Settings, { position: "bottom" })
    expect(popup()).toBeNull()

    await open()
    // The popup itself has the focus.
    await until(() => expect(document.activeElement).toBe(popup()))
    await userEvent.click(slot("drawer-close")!)
    await closed()
    await until(() => expect(document.activeElement).toBe(slot("drawer-trigger")))

    await open()
    await userEvent.click(document.querySelector("[data-slot=drawer-popup] > [aria-label=Close]")!)
    await closed()

    await open()
    await userEvent.keyboard("{Escape}")
    await closed()

    await open()
    await userEvent.click(document.body, { position: { x: 5, y: 5 } })
    await closed()
  })

  it("sits on its edge of the screen", async () => {
    const boxOf = async (position: string) => {
      mounted = await mount(Settings, { position })
      await open()
      const box = popup()!.getBoundingClientRect()
      await mounted.unmount()
      return box
    }
    const { innerHeight, innerWidth } = window
    const bottom = await boxOf("bottom")
    expect([bottom.left, bottom.right, bottom.bottom]).toEqual([0, innerWidth, innerHeight])
    expect(bottom.height).toBeGreaterThan(100)
    const top = await boxOf("top")
    expect([top.left, top.right, top.top]).toEqual([0, innerWidth, 0])
    const left = await boxOf("left")
    expect([left.left, left.top, left.bottom, left.width]).toEqual([0, 0, innerHeight, Math.min(448, innerWidth - 48)])
    const right = await boxOf("right")
    expect([right.right, right.top, right.bottom]).toEqual([innerWidth, 0, innerHeight])
  })

  it("focuses the first control instead of the popup with `focusPopup: false`", async () => {
    mounted = await mount(Settings, { position: "bottom", focusPopup: false })
    await open()
    await until(() => {
      expect(document.activeElement).not.toBe(popup())
      expect(popup()!.contains(document.activeElement)).toBe(true)
    })
  })

  it.each([
    ["in a DrawerPopup", {}],
    ["in a DrawerPopup kept mounted", { keepMounted: true }],
    ["in layers composed by hand", { layersByHand: true }]
  ])("focuses the popup, or a control with autofocus in it, %s", async (_name, composition) => {
    for (const marksRowName of [undefined, "autofocus", "initialFocus"]) {
      mounted = await mount(Settings, { ...composition, marksRowName, position: "bottom", tall: true })
      const focused = () => marksRowName === undefined ? popup() : document.querySelector("#row-name")
      for (const press of [() => userEvent.keyboard("{Enter}"), () => userEvent.click(slot("drawer-trigger")!)]) {
        slot("drawer-trigger")!.focus()
        await press()
        await opened()
        await until(() => expect(document.activeElement).toBe(focused()))
        // What marked the popup for the focus is gone from the markup, and the focus stays.
        await until(() => expect(popup()!.hasAttribute("autofocus")).toBe(false))
        await mounted.settle()
        expect(document.activeElement).toBe(focused())
        await userEvent.keyboard("{Escape}")
        await until(() => expect(popup()?.checkVisibility() ?? false).toBe(false))
        await until(() => expect(document.activeElement).toBe(slot("drawer-trigger")))
      }
      await mounted.unmount()
    }
    mounted = undefined
  })

  it.each([
    ["in a DrawerPopup", false],
    ["in layers composed by hand", true]
  ])("with `focusPopup: false`, focuses the first control and not a panel that overflows, %s", async (_name, layersByHand) => {
    mounted = await mount(Settings, { position: "bottom", focusPopup: false, layersByHand, tall: true })
    slot("drawer-trigger")!.focus()
    await userEvent.keyboard("{Enter}")
    await opened()
    await until(() => expect(document.activeElement).toBe(document.querySelector("#add")))
    await until(() =>
      expect(popup()!.querySelector("[data-slot=scroll-area-viewport]")!.getAttribute("tabindex")).toBe("0")
    )
  })

  it("hides instead of leaving the document when kept mounted, and still slides in and out", async () => {
    mounted = await mount(Settings, { position: "bottom", keepMounted: true }, { motion: true })
    const kept = popup()!
    expect(kept.checkVisibility()).toBe(false)
    const ran: Array<string> = []
    const onRun = (event: TransitionEvent) => {
      if (event.target === kept) ran.push(event.propertyName)
    }
    document.addEventListener("transitionrun", onRun)
    try {
      for (let index = 0; index < 2; index++) {
        await userEvent.click(slot("drawer-trigger")!)
        await until(() => {
          expect(kept.checkVisibility()).toBe(true)
          expect(kept.getBoundingClientRect().bottom).toBeCloseTo(innerHeight, 1)
        })
        expect(ran).toContain("transform")

        ran.length = 0
        await userEvent.keyboard("{Escape}")
        await until(() => expect(kept.checkVisibility()).toBe(false))
        expect(ran).toContain("transform")
        expect(popup()).toBe(kept)
        ran.length = 0
      }
    } finally {
      document.removeEventListener("transitionrun", onRun)
    }
  })

  it("follows the height of its content", async () => {
    mounted = await mount(Settings, { position: "bottom" })
    await open()
    const before = popup()!.getBoundingClientRect().height
    await userEvent.click(document.querySelector("#add")!)
    await until(() => expect(popup()!.getBoundingClientRect().height).toBe(before + 40))
    expect(popup()!.getBoundingClientRect().bottom).toBe(window.innerHeight)
  })

  it.each(["bottom", "top", "left", "right"])("slides in from the %s and out, and is removed once it is out", async (position) => {
    mounted = await mount(Settings, { position }, { motion: true })
    const horizontal = position === "left" || position === "right"
    const outward = position === "bottom" || position === "right" ? 1 : -1
    const place = () => popup()!.getBoundingClientRect()[horizontal ? "x" : "y"]
    // Where the popup and the backdrop's opacity are half way through the transition that a style change just started.
    const halfway = () => {
      const running = [popup()!, slot("drawer-backdrop")!].map((element, index) =>
        element.getAnimations().find((animation) =>
          animation instanceof CSSTransition && animation.transitionProperty === (index === 0 ? "transform" : "opacity")
        )
      )
      if (running.some((animation) => animation === undefined)) return undefined
      for (const animation of running) {
        animation!.pause()
        animation!.currentTime = Number(animation!.effect!.getComputedTiming().duration) / 2
      }
      const middle = { place: place(), opacity: Number(getComputedStyle(slot("drawer-backdrop")!).opacity) }
      for (const animation of running) {
        animation!.currentTime = 0
        animation!.play()
      }
      return middle
    }
    // Runs as each change lands, before it is painted, so a slow frame hides nothing.
    let start: { readonly place: number; readonly backdrop: boolean } | undefined
    let entering: ReturnType<typeof halfway>
    let leaving: ReturnType<typeof halfway>
    let ending: { readonly backdrop: boolean; readonly closed: boolean; readonly durations: ReadonlyArray<string> } | undefined
    const observer = new MutationObserver(() => {
      const element = popup()
      const backdrop = slot("drawer-backdrop")
      if (element === null || backdrop === null) return
      if (element.hasAttribute("data-starting-style")) {
        start ??= { place: place(), backdrop: backdrop.hasAttribute("data-starting-style") }
      } else if (element.hasAttribute("data-ending-style")) {
        ending ??= {
          backdrop: backdrop.hasAttribute("data-ending-style"),
          closed: element.hasAttribute("data-closed"),
          durations: [element, backdrop].map((layer) => getComputedStyle(layer).transitionDuration)
        }
        leaving ??= halfway()
      } else entering ??= halfway()
    })
    observer.observe(document.body, { subtree: true, childList: true, attributes: true })
    try {
      await open()
      expect(popup()!.hasAttribute("data-open")).toBe(true)
      const rest = place()
      const size = popup()!.getBoundingClientRect()[horizontal ? "width" : "height"]
      const away = (at: number) => (at - rest) * outward
      // It came in from past its edge, through the places between, as the backdrop faded in.
      expect(start!.backdrop).toBe(true)
      expect(away(start!.place)).toBeCloseTo(size, 0)
      expect(away(entering!.place)).toBeGreaterThan(0)
      expect(away(entering!.place)).toBeLessThan(size)
      expect(entering!.opacity).toBeGreaterThan(0)
      expect(entering!.opacity).toBeLessThan(1)

      await userEvent.keyboard("{Escape}")
      await closed()
      expect(ending).toMatchObject({ backdrop: true, closed: true })
      // 400ms at the default swipe strength, on both: the backdrop reads the strength too.
      expect(ending!.durations[0]!.split(", ")).toContain("0.4s")
      expect(ending!.durations[1]).toBe("0.4s")
      expect(away(leaving!.place)).toBeGreaterThan(0)
      expect(away(leaving!.place)).toBeLessThan(size)
      expect(leaving!.opacity).toBeGreaterThan(0)
      expect(leaving!.opacity).toBeLessThan(1)
    } finally {
      observer.disconnect()
    }
  })

  it("is swiped away, with the backdrop following, and slides back from a short swipe", async () => {
    mounted = await mount(Settings, { position: "bottom" })
    await open()
    const rest = popup()!.getBoundingClientRect()
    const from = centre(slot("drawer-title")!)

    // A slow drag of a few pixels: it follows the pointer, then comes back.
    await drag(from, [0, 24], {
      steps: 30,
      during: () => {
        expect(popup()!.hasAttribute("data-swiping")).toBe(true)
        expect(slot("drawer-backdrop")!.hasAttribute("data-swiping")).toBe(true)
        expect(popup()!.getBoundingClientRect().top - rest.top).toBeCloseTo(24, 0)
        expect(Number(slot("drawer-backdrop")!.style.getPropertyValue("--drawer-swipe-progress")))
          .toBeCloseTo(24 / rest.height, 2)
      }
    })
    await until(() => {
      expect(popup()!.hasAttribute("data-swiping")).toBe(false)
      expect(popup()!.getBoundingClientRect().top).toBe(rest.top)
    })

    await drag(from, [0, rest.height * 0.8])
    await closed()
  })

  it("lets a mouse drag select the panel's text instead of swiping", async () => {
    mounted = await mount(Settings, { position: "bottom" })
    await open()
    const text = document.querySelector("[data-slot=drawer-panel] p")!.getBoundingClientRect()
    await drag([text.x + 2, text.y + 8], [60, 8], {
      during: () => {
        expect(document.getSelection()!.toString()).not.toBe("")
        expect(popup()!.hasAttribute("data-swiping")).toBe(false)
      }
    })
    await mounted.settle()
    expect(document.getSelection()!.toString()).not.toBe("")
    expect(popup()!.hasAttribute("data-open")).toBe(true)
  })

  it("is swiped open from the swipe area", async () => {
    mounted = await mount(Settings, { position: "left" })
    const area = slot("drawer-swipe-area")!.getBoundingClientRect()
    expect([area.left, area.top, area.width, area.height]).toEqual([0, 0, 32, window.innerHeight])
    await drag([10, 200], [300, 0], {
      steps: 12,
      // The popup comes in under the pointer.
      during: () => {
        const part = popup()?.getBoundingClientRect().left ?? Number.NaN
        expect(part).toBeLessThan(0)
        expect(part).toBeGreaterThan(-448)
      }
    })
    await opened()
    expect(popup()!.getBoundingClientRect().left).toBe(0)
  })

  it("rests at its snap points", async () => {
    mounted = await mount(Settings, { position: "bottom", snapPoints: ["200px", 1] })
    await open()
    const low = popup()!.getBoundingClientRect().top
    expect(low).toBe(window.innerHeight - 200)
    await until(() => expect(getComputedStyle(slot("drawer-backdrop")!).opacity).toBe("0"))

    await drag(centre(slot("drawer-title")!), [0, -(low - 40)], { steps: 12 })
    await until(() => {
      expect(popup()!.hasAttribute("data-expanded")).toBe(true)
      expect(popup()!.getBoundingClientRect().top).toBeLessThan(20)
      expect(popup()!.getBoundingClientRect().bottom).toBe(window.innerHeight)
    })
    await until(() => expect(getComputedStyle(slot("drawer-backdrop")!).opacity).toBe("1"))
  })

  it("menu items toggle, pick and close", async () => {
    mounted = await mount(Player, {})
    const item = (text: string) =>
      Array.from(document.querySelectorAll<HTMLElement>("[data-slot^=drawer-menu-], [data-slot=drawer-close]"))
        .find((element) => element.textContent === text)!
    await open()

    const shuffle = item("Shuffle")
    expect(shuffle.querySelector("svg")).toBeNull()
    await userEvent.click(shuffle)
    await until(() => expect(item("Shuffle").getAttribute("aria-checked")).toBe("true"))
    expect(item("Shuffle").querySelector("svg")!.getBoundingClientRect().width).toBeGreaterThan(10)
    // The label starts beside the tick, at the start of its column.
    const label = document.createRange()
    label.selectNodeContents(item("Shuffle").querySelector("span:last-child")!)
    expect(label.getBoundingClientRect().left - item("Shuffle").getBoundingClientRect().left).toBeLessThan(40)

    const thumb = () => item("Sync").querySelector("span > span")!.getBoundingClientRect().left
    const off = thumb()
    item("Sync").focus()
    await userEvent.keyboard(" ")
    await until(() => expect(item("Sync").hasAttribute("data-checked")).toBe(true))
    await until(() => expect(thumb()).toBeGreaterThan(off + 5))

    await userEvent.click(item("Artist"))
    await userEvent.keyboard("{ArrowDown}")
    await until(() => expect(item("Album").getAttribute("aria-checked")).toBe("true"))
    expect(item("Artist").getAttribute("aria-checked")).toBe("false")
    await until(() => expect(document.activeElement).toBe(item("Album")))

    // None of those closed the drawer, and neither does a disabled item.
    await userEvent.click(item("Duplicate"), { force: true })
    await mounted.settle()
    expect(labelled("Actions")!.hasAttribute("data-open")).toBe(true)
    await userEvent.click(item("Edit"))
    await closed()
  })

  it.each([
    ["drawn after its popup", false],
    ["drawn inside its popup", true]
  ])("stacks under a nested drawer %s, comes forward as it is swiped, and goes back to its own height", async (_, nestedInside) => {
    mounted = await mount(Player, { nestedInside }, { motion: true })
    await open()
    const below = labelled("Actions")!
    const heightOf = () => below.offsetHeight
    const own = heightOf()

    /**
     * The heights the drawer below has half way through each animation of its height, until `done`.
     * It looks in every frame, and a slow frame doesn't move a new animation past its start.
     */
    const heightsHalfwayUntil = async (done: () => boolean) => {
      const heights: Array<number> = []
      const seen = new Set<Animation>()
      const deadline = performance.now() + 8000
      while (!done()) {
        expect(performance.now()).toBeLessThan(deadline)
        await frame()
        for (const animation of below.getAnimations()) {
          const effect = animation.effect as KeyframeEffect
          if (seen.has(animation) || !effect.getKeyframes().some((keyframe) => "height" in keyframe)) continue
          seen.add(animation)
          const at = animation.currentTime
          animation.pause()
          animation.currentTime = Number(effect.getComputedTiming().duration) / 2
          heights.push(heightOf())
          animation.currentTime = at
          animation.play()
        }
      }
      return heights
    }

    const opening = heightsHalfwayUntil(() =>
      labelled("Playlists") !== null && heightOf() === labelled("Playlists")!.offsetHeight
    )
    await userEvent.click(slot("drawer-menu-trigger")!)
    const openingHeights = await opening
    const above = labelled("Playlists")!
    // Half way it has a height between the two, so it is animated.
    const nested = above.offsetHeight
    const between = (height: number) => height > Math.min(own, nested) && height < Math.max(own, nested)
    expect(openingHeights.some(between)).toBe(true)
    expect(below.hasAttribute("data-nested-drawer-open")).toBe(true)
    expect(slot("drawer-menu-trigger")!.getAttribute("aria-expanded")).toBe("true")
    const settled = () =>
      until(() => expect([above, below].flatMap((element) => element.getAnimations())).toEqual([]))
    await until(() => expect(new DOMMatrix(getComputedStyle(below).transform).a).toBeCloseTo(0.95, 3))
    await settled()
    expect(document.querySelectorAll("[data-slot=drawer-backdrop]").length).toBe(1)

    const from = centre(above.querySelector("[data-slot=drawer-bar]")!)
    await drag(from, [0, 60], {
      steps: 60,
      during: () =>
        expect(Number(below.style.getPropertyValue("--drawer-swipe-progress"))).toBeCloseTo(60 / nested, 2)
    })
    await until(() => expect(Number(below.style.getPropertyValue("--drawer-swipe-progress"))).toBe(0))
    await settled()

    // Escape closes the top one alone.
    const closing = heightsHalfwayUntil(() => heightOf() === own && labelled("Playlists") === null)
    await userEvent.keyboard("{Escape}")
    expect((await closing).some(between)).toBe(true)
    expect(below.hasAttribute("data-nested-drawer-open")).toBe(false)
    await until(() => expect(document.activeElement).toBe(slot("drawer-menu-trigger")))
    await userEvent.keyboard("{Escape}")
    await closed()
  })
})
