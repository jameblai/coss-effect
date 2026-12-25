/** Records what each frame shows: what the browser is about to paint, and not a state between two frames. */
export interface Frames<A> {
  /** Ends the recording, and gives what `read` found in each frame, without the repeats. */
  readonly stop: () => ReadonlyArray<A>
}

export const recordFrames = <A>(read: () => A): Frames<A> => {
  const found: Array<A> = []
  const probe = document.createElement("i")
  probe.style.cssText = "position:fixed;width:1px;height:1px;pointer-events:none"
  document.body.append(probe)
  let recording = true
  const next = () => {
    if (!recording) return
    // An observer that is new in a frame is called in it, after the layout and the older observers.
    new ResizeObserver((_, observer) => {
      observer.disconnect()
      if (!recording) return
      const value = read()
      if (JSON.stringify(value) !== JSON.stringify(found.at(-1))) found.push(value)
    }).observe(probe)
    requestAnimationFrame(next)
  }
  next()
  return {
    stop: () => {
      recording = false
      probe.remove()
      return found
    }
  }
}

/** Waits until `count` frames have passed. */
export const passFrames = async (count: number): Promise<void> => {
  for (let index = 0; index < count; index++) await new Promise((resolve) => requestAnimationFrame(resolve))
}
