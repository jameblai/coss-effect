/** Drives one screen on both sides with the same trusted events, and reports where what a user sees differs. */
import "../../support/parity.css"
import type { ReactNode } from "react"
import { createRoot } from "react-dom/client"
import { flushSync } from "react-dom"
import { mount } from "../../support/mount.ts"
import { parkPointer } from "../../support/pointer.ts"

export const wait = (ms = 60) => new Promise<void>((resolve) => setTimeout(resolve, ms))
export const frames = async (count = 3) => {
  for (let index = 0; index < count; index++) {
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
    await new Promise<void>((resolve) => setTimeout(resolve, 0))
  }
}
export const idle = async (ms = 60) => {
  await frames()
  await wait(ms)
  await frames()
}

export const q = <T extends HTMLElement = HTMLElement>(selector: string): T | null => document.querySelector<T>(selector)
export const qa = (selector: string): Array<HTMLElement> => Array.from(document.querySelectorAll<HTMLElement>(selector))

/** A name for an element that is the same on both sides. */
export const name = (element: Element | null): string => {
  if (element === null) return "(none)"
  if (element === document.body) return "<body>"
  const slot = element.getAttribute("data-slot")
  const label = element.getAttribute("aria-label")
  const role = element.getAttribute("role")
  const text = (element.textContent ?? "").trim().slice(0, 24)
  const tag = element.tagName.toLowerCase()
  return [slot ?? tag, role !== null ? `role=${role}` : "", label !== null ? `"${label}"` : text !== "" ? `'${text}'` : ""]
    .filter((part) => part !== "").join(" ")
}
export const active = (): string => name(document.activeElement)

const round = (value: number) => Math.round(value)
export const box = (element: Element | null): string => {
  if (element === null) return "(none)"
  const rect = element.getBoundingClientRect()
  return `${round(rect.x)},${round(rect.y)} ${round(rect.width)}x${round(rect.height)}`
}
/** Where `element` is next to `anchor`: the offsets of its edges. */
export const near = (element: Element | null, anchor: Element | null): string => {
  if (element === null || anchor === null) return "(none)"
  const a = element.getBoundingClientRect()
  const b = anchor.getBoundingClientRect()
  return `dx=${round(a.left - b.left)} dy=${round(a.top - b.bottom)} dr=${round(a.right - b.right)} w=${round(a.width)} h=${round(a.height)}`
}
/** Whether the element is what a press on its centre would hit. */
export const onTop = (element: Element | null): string => {
  if (element === null) return "(none)"
  const rect = element.getBoundingClientRect()
  const hit = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2)
  return hit !== null && (element === hit || element.contains(hit)) ? "on top" : `covered by ${name(hit)}`
}
export const shown = (selector: string): string => {
  const element = q(selector)
  if (element === null) return "absent"
  const rect = element.getBoundingClientRect()
  const style = getComputedStyle(element)
  return rect.width > 0 && rect.height > 0 && style.visibility !== "hidden" && !element.closest("[hidden]") ? "shown" : "hidden"
}
export const style = (element: Element | null, ...properties: ReadonlyArray<string>): string => {
  if (element === null) return "(none)"
  const computed = getComputedStyle(element)
  return properties.map((property) => `${property}=${computed.getPropertyValue(property)}`).join("; ")
}
export const formData = (selector = "form"): string => {
  const form = q<HTMLFormElement>(selector)
  if (form === null) return "(no form)"
  return Array.from(new FormData(form).entries(), ([key, value]) => `${key}=${String(value)}`).sort().join("&")
}

export type Log = (label: string, value: string) => void
export type Script = (log: Log) => Promise<void>

const fresh = async (): Promise<HTMLElement> => {
  document.documentElement.removeAttribute("data-motion")
  document.body.innerHTML = ""
  await parkPointer()
  const container = document.createElement("div")
  container.id = "root"
  document.body.append(container)
  return container
}

const record = async (script: Script): Promise<Array<readonly [string, string]>> => {
  const out: Array<readonly [string, string]> = []
  try {
    await script((label, value) => out.push([label, value]))
  } catch (error) {
    out.push(["THREW", String(error).slice(0, 300)])
  }
  return out
}

export interface Driven {
  readonly reference: Array<readonly [string, string]>
  readonly effect: Array<readonly [string, string]>
  /** One line per step whose observation differs. */
  readonly differences: Array<string>
  readonly all: string
}

export const drive = async (
  reference: ReactNode,
  component: unknown,
  props: unknown,
  script: Script,
  before?: () => void
): Promise<Driven> => {
  const container = await fresh()
  before?.()
  const root = createRoot(container)
  flushSync(() => root.render(reference))
  await idle()
  const referenceLog = await record(script)
  root.unmount()

  const mounted = await mount(component, props)
  before?.()
  await idle()
  const effectLog = await record(script)
  await mounted.unmount()
  document.body.innerHTML = ""

  const differences: Array<string> = []
  const length = Math.max(referenceLog.length, effectLog.length)
  const all: Array<string> = []
  for (let index = 0; index < length; index++) {
    const a = referenceLog[index]
    const b = effectLog[index]
    const label = a?.[0] ?? b?.[0] ?? "?"
    if (a?.[0] !== b?.[0] || a?.[1] !== b?.[1]) {
      differences.push(`${label}\n    coss:   ${a?.[1] ?? "(no step)"}\n    effect: ${b?.[1] ?? "(no step)"}${a?.[0] !== b?.[0] ? `  [label ${b?.[0]}]` : ""}`)
    }
    all.push(`${label}: ${a?.[1]}${a?.[1] === b?.[1] ? "" : `   <> effect: ${b?.[1]}`}`)
  }
  return { reference: referenceLog, effect: effectLog, differences, all: all.join("\n") }
}
