import { userEvent } from "vitest/browser"

/**
 * Moves the real mouse pointer to the left edge of the page, three quarters of
 * the way down, where the tests draw nothing. The pointer otherwise stays where
 * the last test left it, and whatever is drawn under it next is hovered a
 * moment later, at a time no test controls.
 */
export const parkPointer = async (): Promise<void> => {
  const spot = document.createElement("div")
  spot.style.cssText = "position:fixed;left:0;top:75%;width:1px;height:1px;z-index:2147483647"
  document.body.append(spot)
  try {
    await userEvent.hover(spot)
  } finally {
    spot.remove()
  }
}
