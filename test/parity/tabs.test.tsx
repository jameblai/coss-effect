import { Icon } from "#lib/icons"
import { Badge } from "#ui/badge"
import { TabsList, TabsPanel, TabsRoot, type TabsSize, TabsTab, type TabsVariant } from "#ui/tabs"
import { tooltipDefaults, TooltipPopup, TooltipTrigger } from "#ui/tooltip"
import { Badge as CossBadge } from "@coss/ui/components/badge"
import {
  Tabs as CossTabs,
  TabsList as CossTabsList,
  TabsPanel as CossTabsPanel,
  TabsTab as CossTabsTab
} from "@coss/ui/components/tabs"
import {
  Tooltip as CossTooltip,
  TooltipPopup as CossTooltipPopup,
  TooltipProvider as CossTooltipProvider,
  TooltipTrigger as CossTooltipTrigger
} from "@coss/ui/components/tooltip"
import type { Html } from "effect/ui/html"
import { Tabs, type TabsTab as KitTabsTab, Tooltip } from "effect/ui/kit"
import {
  BoxIcon as LucideBoxIcon,
  HouseIcon as LucideHouseIcon,
  PanelsTopLeftIcon as LucidePanelsTopLeftIcon,
  SettingsIcon as LucideSettingsIcon
} from "lucide-react"
import type { ReactNode } from "react"
import { afterEach, describe, expect, it } from "vitest"
import { page, userEvent } from "vitest/browser"
import { parity } from "../support/parity.tsx"

// lucide's icons the particles draw, which the library's icon set doesn't have.
const HouseIcon = (h: Html.H<never>, options: { readonly class?: string } = {}) =>
  Icon(h, "house", [
    ["path", { d: "M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" }],
    ["path", {
      d: "M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"
    }]
  ], options)
const PanelsTopLeftIcon = (h: Html.H<never>, options: { readonly class?: string } = {}) =>
  Icon(h, "panels-top-left", [
    ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2" }],
    ["path", { d: "M3 9h18" }],
    ["path", { d: "M9 21V9" }]
  ], options)
const SettingsIcon = (h: Html.H<never>) =>
  Icon(h, "settings", [
    [
      "path",
      {
        d: "M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915"
      }
    ],
    ["circle", { cx: "12", cy: "12", r: "3" }]
  ])
const BoxIcon = (h: Html.H<never>, options: { readonly class?: string } = {}) =>
  Icon(h, "box", [
    [
      "path",
      {
        d: "M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"
      }
    ],
    ["path", { d: "m3.3 7 8.7 5 8.7-5" }],
    ["path", { d: "M12 22V12" }]
  ], options)

const ignore = { Selected: () => undefined }

const content = (text: string) => <p className="p-4 text-center text-muted-foreground text-xs">{text}</p>
const effectContent = (h: Html.H<never>, text: string) =>
  h.p.class("p-4 text-center text-muted-foreground text-xs").children(text)

interface Case {
  readonly value?: string
  readonly orientation?: "horizontal" | "vertical"
  readonly rootClass?: string
  readonly variant?: TabsVariant
  readonly size?: TabsSize
  readonly listClass?: string
  /** Wraps the list, as the underline particles do with a border. */
  readonly listWrapper?: string
  readonly tabs?: ReadonlyArray<KitTabsTab>
  readonly keepMounted?: boolean
}

/** Draws one particle on both sides, from the tab labels and their panels' text. */
const particle = (
  options: Case,
  tabs: ReadonlyArray<{
    readonly value: string
    readonly reference: { readonly className?: string; readonly ariaLabel?: string; readonly children: ReactNode }
    readonly effect: (
      h: Html.H<never>
    ) => { readonly class?: string; readonly ariaLabel?: string; readonly children: ReadonlyArray<unknown> }
    readonly panel: string
  }>
) => {
  const value = options.value ?? "tab-1"
  const list = (
    <CossTabsList
      {...(options.variant ? { variant: options.variant } : {})}
      {...(options.size ? { size: options.size } : {})}
      {...(options.listClass ? { className: options.listClass } : {})}
    >
      {tabs.map((tab) => (
        <CossTabsTab
          key={tab.value}
          value={tab.value}
          disabled={options.tabs?.find((entry) => entry.value === tab.value)?.disabled}
          {...(tab.reference.className ? { className: tab.reference.className } : {})}
          {...(tab.reference.ariaLabel ? { "aria-label": tab.reference.ariaLabel } : {})}
        >
          {tab.reference.children}
        </CossTabsTab>
      ))}
    </CossTabsList>
  )
  return {
    reference: (
      <CossTabs
        value={value}
        {...(options.orientation ? { orientation: options.orientation } : {})}
        {...(options.rootClass ? { className: options.rootClass } : {})}
      >
        {options.listWrapper ? <div className={options.listWrapper}>{list}</div> : list}
        {tabs.map((tab) => (
          <CossTabsPanel key={tab.value} value={tab.value} keepMounted={options.keepMounted}>
            {content(tab.panel)}
          </CossTabsPanel>
        ))}
      </CossTabs>
    ),
    effect: (h: Html.H<never>) =>
      Tabs(h, {
        props: {
          value,
          tabs: options.tabs ?? tabs.map((tab) => ({ value: tab.value })),
          ...(options.orientation ? { orientation: options.orientation } : {}),
          ...(options.keepMounted ? { keepMounted: true } : {})
        },
        onEmit: ignore,
        view: (parts) => {
          const effectList = TabsList(h, parts, {
            variant: options.variant,
            class: options.listClass
          }).children(
            tabs.map((tab) => {
              const drawn = tab.effect(h)
              return TabsTab(h, parts, { value: tab.value, size: options.size, class: drawn.class })
                .attr("aria-label", drawn.ariaLabel)
                .children(...(drawn.children as ReadonlyArray<string>))
            })
          )
          return TabsRoot(h, parts, { class: options.rootClass }).children(
            options.listWrapper ? h.div.class(options.listWrapper).children(effectList) : effectList,
            tabs.map((tab) => TabsPanel(h, parts, { value: tab.value })?.children(effectContent(h, tab.panel)))
          )
        }
      })
  }
}

const plain = (n: number) => ({
  value: `tab-${n}`,
  reference: { children: `Tab ${n}` },
  effect: () => ({ children: [`Tab ${n}`] }),
  panel: `Tab ${n} content`
})
const plainThree = [plain(1), plain(2), plain(3)]

const withIcons = [
  {
    value: "tab-1",
    reference: { children: [<LucideHouseIcon aria-hidden="true" key="i" />, "Overview"] },
    effect: (h: Html.H<never>) => ({ children: [HouseIcon(h), "Overview"] }),
    panel: "Overview content"
  },
  {
    value: "tab-2",
    reference: { children: [<LucidePanelsTopLeftIcon aria-hidden="true" key="i" />, "Projects"] },
    effect: (h: Html.H<never>) => ({ children: [PanelsTopLeftIcon(h), "Projects"] }),
    panel: "Projects content"
  },
  {
    value: "tab-3",
    reference: { children: [<LucideSettingsIcon aria-hidden="true" key="i" />, "Settings"] },
    effect: (h: Html.H<never>) => ({ children: [SettingsIcon(h), "Settings"] }),
    panel: "Settings content"
  }
]

const check = (result: Awaited<ReturnType<typeof parity>>) => {
  expect(result.pixels).toEqual([])
  expect(result.rendered).toEqual([])
}

/** Draws a case in the dark theme. */
const inTheDark = () => document.documentElement.classList.add("dark")
afterEach(async () => {
  document.documentElement.classList.remove("dark")
  await page.viewport(1280, 800)
})

describe("tabs", () => {
  it("default (p-tabs-1)", async () => {
    const result = await parity(particle({}, plainThree))
    check(result)
  })

  it("the second tab active", async () => {
    const result = await parity(particle({ value: "tab-2" }, plainThree))
    check(result)
  })

  it("small (p-tabs-14)", async () => {
    const result = await parity(particle({ size: "sm" }, plainThree))
    check(result)
  })

  it("large (p-tabs-15)", async () => {
    const result = await parity(particle({ size: "lg", value: "tab-3" }, plainThree))
    check(result)
  })

  it("underline (p-tabs-2)", async () => {
    const result = await parity(particle({ variant: "underline", listWrapper: "border-b", value: "tab-2" }, plainThree))
    check(result)
  })

  it("vertical (p-tabs-3)", async () => {
    const result = await parity(
      particle({ orientation: "vertical", rootClass: "w-full", value: "tab-2" }, plainThree)
    )
    check(result)
  })

  it("underline, vertical (p-tabs-4)", async () => {
    const result = await parity(
      particle({
        orientation: "vertical",
        rootClass: "w-full flex-row",
        variant: "underline",
        listWrapper: "border-s",
        value: "tab-2"
      }, plainThree)
    )
    check(result)
  })

  it("rounded list (p-tabs-5)", async () => {
    const result = await parity(particle({ listClass: "[--radius:9999px]" }, plainThree))
    check(result)
  })

  it("icons and labels (p-tabs-6)", async () => {
    const result = await parity(particle({}, withIcons))
    check(result)
  })

  it("underline with icons (p-tabs-7)", async () => {
    const result = await parity(particle({ variant: "underline", listWrapper: "border-b" }, withIcons))
    check(result)
  })

  it("icons only (p-tabs-8)", async () => {
    const result = await parity(
      particle(
        { rootClass: "items-center" },
        withIcons.map((tab) => ({
          value: tab.value,
          reference: {
            ariaLabel: tab.panel.replace(" content", ""),
            children: [(tab.reference.children as Array<ReactNode>)[0]]
          },
          effect: (h: Html.H<never>) => ({
            ariaLabel: tab.panel.replace(" content", ""),
            children: [tab.effect(h).children[0]]
          }),
          panel: tab.panel
        }))
      )
    )
    check(result)
  })

  it("underline, stacked icons (p-tabs-9)", async () => {
    const stacked = [
      {
        value: "tab-1",
        Lucide: LucideHouseIcon,
        icon: HouseIcon,
        label: "Overview",
        py: "py-[calc(--spacing(2)-1px)]"
      },
      {
        value: "tab-2",
        Lucide: LucidePanelsTopLeftIcon,
        icon: PanelsTopLeftIcon,
        label: "Projects",
        py: "py-[calc(--spacing(2)-1px)]"
      },
      { value: "tab-3", Lucide: LucideBoxIcon, icon: BoxIcon, label: "Packages", py: "py-[calc(--spacing(2.5)-1px)]" }
    ]
    const result = await parity(
      particle(
        { rootClass: "items-center", variant: "underline", listWrapper: "border-b" },
        stacked.map((tab) => ({
          value: tab.value,
          reference: {
            className: `h-auto! flex-col gap-1.5 ${tab.py}`,
            children: [<tab.Lucide aria-hidden="true" className="opacity-64" key="i" />, tab.label]
          },
          effect: (h: Html.H<never>) => ({
            class: `h-auto! flex-col gap-1.5 ${tab.py}`,
            children: [tab.icon(h, { class: "opacity-64" }), tab.label]
          }),
          panel: `${tab.label} content`
        }))
      )
    )
    check(result)
  })

  it("badges (p-tabs-10)", async () => {
    const counts = [["tab-1", "All", "128"], ["tab-2", "Pending", "8"], ["tab-3", "Completed", "120"]] as const
    const result = await parity(
      particle(
        {},
        counts.map(([value, label, count]) => ({
          value,
          reference: {
            children: [
              label,
              <CossBadge className="not-in-data-active:text-muted-foreground" key="b" variant="outline">
                {count}
              </CossBadge>
            ]
          },
          effect: (h: Html.H<never>) => ({
            children: [
              label,
              Badge(h, { variant: "outline", class: "not-in-data-active:text-muted-foreground" }).children(count)
            ]
          }),
          panel: `${label} items content`
        }))
      )
    )
    check(result)
  })

  it("square icon tabs with a corner badge (p-tabs-12)", async () => {
    const result = await parity(
      particle(
        { rootClass: "items-center" },
        withIcons.map((tab, index) => ({
          value: tab.value,
          reference: {
            ariaLabel: tab.panel.replace(" content", ""),
            className: "size-10!",
            children: [
              (tab.reference.children as Array<ReactNode>)[0],
              index === 1 && (
                <CossBadge
                  className="absolute end-0 top-0 rounded-full not-in-data-active:opacity-64"
                  key="b"
                  size="sm"
                >
                  5
                </CossBadge>
              )
            ]
          },
          effect: (h: Html.H<never>) => ({
            ariaLabel: tab.panel.replace(" content", ""),
            class: "size-10!",
            children: [
              tab.effect(h).children[0],
              index === 1 &&
              Badge(h, { size: "sm", class: "absolute end-0 top-0 rounded-full not-in-data-active:opacity-64" })
                .children("5")
            ]
          }),
          panel: tab.panel
        }))
      )
    )
    check(result)
  })

  it("underline, vertical, with icons (p-tabs-11)", async () => {
    const result = await parity(particle(
      { variant: "underline", orientation: "vertical", rootClass: "w-full flex-row", listWrapper: "border-s" },
      withIcons
    ))
    check(result)
  })

  /** A tooltip per tab, in a wrapper that takes no box: `open` names the tab whose tooltip shows. */
  const withTooltips = (open?: string) => {
    const entries = [
      { value: "tab-1", label: "Overview", reference: LucideHouseIcon, effect: HouseIcon },
      { value: "tab-2", label: "Projects", reference: LucidePanelsTopLeftIcon, effect: PanelsTopLeftIcon },
      { value: "tab-3", label: "Settings", reference: LucideSettingsIcon, effect: SettingsIcon }
    ]
    return parity({
      reference: (
        <CossTooltipProvider>
          <div className="flex h-96 items-center">
            <CossTabs defaultValue="tab-1">
              <CossTabsList>
                {entries.map(({ label, reference: Glyph, value }) => (
                  <CossTooltip key={value} open={value === open}>
                    <CossTooltipTrigger render={<CossTabsTab aria-label={label} value={value} />}>
                      <Glyph aria-hidden="true" />
                    </CossTooltipTrigger>
                    <CossTooltipPopup>{label}</CossTooltipPopup>
                  </CossTooltip>
                ))}
              </CossTabsList>
              {entries.map(({ label, value }) => (
                <CossTabsPanel key={value} value={value}>{content(`${label} content`)}</CossTabsPanel>
              ))}
            </CossTabs>
          </div>
        </CossTooltipProvider>
      ),
      effect: (h) =>
        h.div.class("flex h-96 items-center").children(
          Tabs(h, {
            props: { value: "tab-1", tabs: entries.map(({ value }) => ({ value })) },
            onEmit: ignore,
            view: (parts) =>
              TabsRoot(h, parts).children(
                TabsList(h, parts).children(
                  entries.map(({ effect: glyph, label, value }) =>
                    Tooltip(h, {
                      key: value,
                      props: { open: value === open, ...tooltipDefaults },
                      onEmit: { RequestedOpen: () => undefined, RequestedClose: () => undefined },
                      view: (tooltip) =>
                        h.div.class("contents").children(
                          TabsTab(h, parts, { value, element: TooltipTrigger(h, tooltip) })
                            .attr("aria-label", label)
                            .children(glyph(h)),
                          TooltipPopup(h, tooltip).children(label)
                        )
                    })
                  )
                ),
                entries.map(({ label, value }) =>
                  TabsPanel(h, parts, { value })?.children(effectContent(h, `${label} content`))
                )
              )
          })
        ),
      // The popup is compared in the tooltip's own test: here its picture is enough.
      scope: ["[aria-label=Projects]", "[data-slot=tab-indicator]", "[data-slot=tabs-content]"]
    })
  }

  it("tabs with tooltips (p-tabs-13)", async () => {
    const result = await withTooltips()
    check(result)
  })

  it("tabs with tooltips, one open (p-tabs-13)", async () => {
    const result = await withTooltips("tab-2")
    check(result)
  })

  for (const open of [false, true]) {
    it(`a tooltip called around the tabs, so its tab stays the list's child, ${open ? "open" : "closed"}`, async () => {
      const result = await parity({
        reference: (
          <CossTooltipProvider>
            <div className="flex h-96 items-center">
              <CossTabs value="a">
                <CossTabsList variant="underline">
                  <CossTabsTab value="a">A</CossTabsTab>
                  <CossTooltip open={open}>
                    <CossTooltipTrigger render={<CossTabsTab value="b" />}>B</CossTooltipTrigger>
                    <CossTooltipPopup>Second</CossTooltipPopup>
                  </CossTooltip>
                </CossTabsList>
                <CossTabsPanel value="a">{content("A")}</CossTabsPanel>
              </CossTabs>
            </div>
          </CossTooltipProvider>
        ),
        effect: (h) =>
          h.div.class("flex h-96 items-center").children(
            Tabs(h, {
              props: { value: "a", tabs: [{ value: "a" }, { value: "b" }] },
              onEmit: ignore,
              view: (parts) =>
                Tooltip(h, {
                  props: { open, ...tooltipDefaults },
                  onEmit: { RequestedOpen: () => undefined, RequestedClose: () => undefined },
                  view: (tooltip) =>
                    TabsRoot(h, parts).children(
                      TabsList(h, parts, { variant: "underline" }).children(
                        TabsTab(h, parts, { value: "a" }).children("A"),
                        TabsTab(h, parts, { value: "b", element: TooltipTrigger(h, tooltip) }).children("B")
                      ),
                      TabsPanel(h, parts, { value: "a" })?.children(effectContent(h, "A")),
                      TooltipPopup(h, tooltip).children("Second")
                    )
                })
            })
          ),
        // The popup is compared in the tooltip's own test: here its picture is enough.
        scope: "[data-slot=tabs-list]"
      })
      check(result)
    })
  }

  it("on a small screen", async () => {
    await page.viewport(400, 800)
    check(await parity(particle({ value: "tab-2" }, withIcons)))
  })

  for (const size of ["sm", "default", "lg"] as const) {
    it(`a tab with a size of its own in a list of size ${size}`, async () => {
      const result = await parity({
        reference: (
          <CossTabs value="a">
            <CossTabsList size={size}>
              <CossTabsTab value="a">A</CossTabsTab>
              <CossTabsTab size="lg" value="b">B</CossTabsTab>
              <CossTabsTab size="sm" value="c">C</CossTabsTab>
            </CossTabsList>
          </CossTabs>
        ),
        effect: (h) =>
          Tabs(h, {
            props: { value: "a", tabs: [{ value: "a" }, { value: "b" }, { value: "c" }] },
            onEmit: ignore,
            view: (parts) =>
              TabsRoot(h, parts).children(
                TabsList(h, parts).children(
                  TabsTab(h, parts, { value: "a", size }).children("A"),
                  TabsTab(h, parts, { value: "b", size: "lg" }).children("B"),
                  TabsTab(h, parts, { value: "c", size: "sm" }).children("C")
                )
              )
          })
      })
      check(result)
    })
  }

  it("a disabled tab", async () => {
    const result = await parity(
      particle({ tabs: [{ value: "tab-1" }, { value: "tab-2", disabled: true }, { value: "tab-3" }] }, plainThree)
    )
    check(result)
  })

  it("panels kept mounted", async () => {
    const result = await parity(particle({ keepMounted: true, value: "tab-2" }, plainThree))
    check(result)
  })

  it("no tab active: no indicator", async () => {
    const result = await parity({
      reference: (
        <CossTabs value={null}>
          <CossTabsList>
            <CossTabsTab value="tab-1">Tab 1</CossTabsTab>
            <CossTabsTab value="tab-2">Tab 2</CossTabsTab>
          </CossTabsList>
        </CossTabs>
      ),
      effect: (h) =>
        Tabs(h, {
          props: { value: null, tabs: [{ value: "tab-1" }, { value: "tab-2" }] },
          onEmit: ignore,
          view: (parts) =>
            TabsRoot(h, parts).children(
              TabsList(h, parts).children(
                TabsTab(h, parts, { value: "tab-1" }).children("Tab 1"),
                TabsTab(h, parts, { value: "tab-2" }).children("Tab 2")
              )
            )
        })
    })
    check(result)
  })

  it("a tab that is a link", async () => {
    const result = await parity({
      reference: (
        <CossTabs value="a">
          <CossTabsList variant="underline">
            <CossTabsTab nativeButton={false} render={<a href="#a" />} value="a">
              A
            </CossTabsTab>
            <CossTabsTab nativeButton={false} render={<a href="#b" />} value="b">
              B
            </CossTabsTab>
          </CossTabsList>
        </CossTabs>
      ),
      effect: (h) =>
        Tabs(h, {
          props: { value: "a", tabs: [{ value: "a" }, { value: "b" }] },
          onEmit: ignore,
          view: (parts) =>
            TabsRoot(h, parts).children(
              TabsList(h, parts, { variant: "underline" }).children(
                TabsTab(h, parts, { value: "a", element: h.a.attr("href", "#a") }).children("A"),
                TabsTab(h, parts, { value: "b", element: h.a.attr("href", "#b") }).children("B")
              )
            )
        })
    })
    check(result)
  })

  it("hover and keyboard focus on a tab, underline hover background", async () => {
    const result = await parity({
      ...particle({ variant: "underline" }, plainThree),
      interact: async (body) => {
        await userEvent.hover(body.querySelectorAll("[data-slot=tabs-tab]")[2]!)
        await userEvent.keyboard("{Tab}")
        expect(document.activeElement?.textContent).toBe("Tab 1")
      }
    })
    check(result)
  })

  for (const variant of ["default", "underline"] as const) {
    it(`${variant}, in the dark theme, a tab hovered`, async () => {
      inTheDark()
      const result = await parity({
        ...particle(
          { variant, tabs: [{ value: "tab-1" }, { value: "tab-2" }, { value: "tab-3", disabled: true }] },
          plainThree
        ),
        interact: (body) => userEvent.hover(body.querySelectorAll("[data-slot=tabs-tab]")[1]!)
      })
      check(result)
    })
  }

  it("classes on every part", async () => {
    const result = await parity({
      reference: (
        <CossTabs className="gap-4" value="a">
          <CossTabsList className="w-full rounded-none">
            <CossTabsTab className="grow-0 px-6" value="a">A</CossTabsTab>
            <CossTabsTab value="b">B</CossTabsTab>
          </CossTabsList>
          <CossTabsPanel className="rounded-lg border p-4" value="a">Content</CossTabsPanel>
        </CossTabs>
      ),
      effect: (h) =>
        Tabs(h, {
          props: { value: "a", tabs: [{ value: "a" }, { value: "b" }] },
          onEmit: ignore,
          view: (parts) =>
            TabsRoot(h, parts, { class: "gap-4" }).children(
              TabsList(h, parts, { class: "w-full rounded-none" }).children(
                TabsTab(h, parts, { value: "a", class: "grow-0 px-6" }).children("A"),
                TabsTab(h, parts, { value: "b" }).children("B")
              ),
              TabsPanel(h, parts, { value: "a", class: "rounded-lg border p-4" })?.children("Content")
            )
        })
    })
    check(result)
  })
})
