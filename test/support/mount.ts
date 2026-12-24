/**
 * Mounts a real, stateful Effect UI component into the page for a behaviour
 * test, styled by the same stylesheet as the parity tests. Drive it with
 * `userEvent` and `page` from `vitest/browser`, which send trusted events.
 */
import "./parity.css"
import { Effect, Exit, Scope } from "effect"
import { BrowserHost } from "effect/ui/html"
import { parkPointer } from "./pointer.ts"

export interface Mounted {
  readonly container: HTMLElement
  /** Waits for the renders and animation frames an interaction caused. */
  readonly settle: () => Promise<void>
  readonly unmount: () => Promise<void>
}

const frames = async (): Promise<void> => {
  for (let index = 0; index < 3; index++) {
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
    await new Promise<void>((resolve) => setTimeout(resolve, 0))
  }
}

export interface MountOptions {
  /** Lets transitions and animations run, to test them. They are stopped otherwise. */
  readonly motion?: boolean | undefined
}

export const mount = async (
  component: unknown,
  props: unknown = {},
  options: MountOptions = {}
): Promise<Mounted> => {
  document.body.innerHTML = ""
  await parkPointer()
  if (options.motion === true) document.documentElement.setAttribute("data-motion", "")
  else document.documentElement.removeAttribute("data-motion")
  const container = document.createElement("div")
  container.id = "root"
  document.body.append(container)
  const scope = Effect.runSync(Scope.make())
  await Effect.runPromise(
    BrowserHost.mountEffect(component as never, props as never, container, { head: false }).pipe(
      Scope.provide(scope)
    ) as Effect.Effect<unknown>
  )
  await frames()
  return {
    container,
    settle: frames,
    unmount: async () => {
      await Effect.runPromise(Scope.close(scope, Exit.void))
      document.documentElement.removeAttribute("data-motion")
    }
  }
}
