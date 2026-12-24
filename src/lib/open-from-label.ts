import { Effect, Stream } from "effect"
import { Mount } from "effect/ui"

/**
 * Makes a click on a `<label>` open the popup of the trigger the label points
 * at. The browser clicks the trigger when its label is clicked. A kit trigger
 * opens on the press of a mouse, which a label's click comes without, and on a
 * click from no pointer: this turns the one into the other.
 *
 * Put it on the trigger's `<button>`, or on an element inside it when the
 * button's one mount is the caller's to use: `h.button.onMount(OpenFromLabel())`.
 */
export const OpenFromLabel = Mount.makeStream("OpenFromLabel", {}, (element: HTMLElement) =>
  Stream.callback<never>(() =>
    Effect.acquireRelease(
      Effect.sync(() => {
        const listening = new AbortController()
        const options = { capture: true, signal: listening.signal }
        let pressed = false
        element.ownerDocument.addEventListener("mousedown", (event) => {
          const trigger = element.closest("button")
          pressed = trigger !== null && event.composedPath().includes(trigger)
        }, options)
        element.ownerDocument.addEventListener("click", (event) => {
          const trigger = element.closest("button")
          const { pointerType } = event as PointerEvent
          if (
            pressed || trigger === null || event.composedPath()[0] !== trigger ||
            (pointerType !== "mouse" && pointerType !== "pen")
          ) return
          event.stopImmediatePropagation()
          // `trigger.click()` does nothing while the label's own click is under way.
          const click = () =>
            trigger.dispatchEvent(new PointerEvent("click", { bubbles: true, cancelable: true, composed: true }))
          // The press on the label closes an open popup, and the click opens it again. A tap is over
          // before the closing is drawn: until then the trigger would take the click to close it.
          if (trigger.getAttribute("aria-expanded") === "true") requestAnimationFrame(() => requestAnimationFrame(click))
          else click()
        }, options)
        return listening
      }),
      (listening) => Effect.sync(() => listening.abort())
    )
  ))
