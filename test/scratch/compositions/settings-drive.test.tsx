import { it } from "vitest"
import { userEvent } from "vitest/browser"
import { active, drive, formData, idle, type Log, near, onTop, q, qa, shown, style } from "./drive.tsx"
import { CossSettings, Settings } from "./settings-screen.tsx"

const labelled = (text: string) =>
  qa("[data-slot=field-label], [data-slot=fieldset-legend], label").find((label) => label.textContent?.trim() === text) ?? null

const script = async (log: Log) => {
  await userEvent.click(q("[data-slot=dialog-trigger]")!)
  await idle()
  log("dialog after open", shown("[data-slot=dialog-popup]"))
  log("focus after open", active())
  const order: Array<string> = []
  for (let index = 0; index < 22; index++) {
    await userEvent.keyboard("{Tab}")
    order.push(active())
  }
  log("tab order", order.join(" | "))
  await userEvent.keyboard("{Shift>}{Tab}{/Shift}")
  log("shift-tab from wrap", active())

  // labels
  await userEvent.click(labelled("Name")!)
  await idle()
  log("click Name label", active())
  await userEvent.click(labelled("Framework")!)
  await idle()
  log("click Framework label focuses", active())
  log("click Framework label opens", shown("[data-slot=select-popup]"))
  await userEvent.keyboard("{Escape}")
  await idle()
  log("dialog after escape from label click", shown("[data-slot=dialog-popup]"))
  if (shown("[data-slot=dialog-popup]") !== "shown") {
    await userEvent.click(q("[data-slot=dialog-trigger]")!)
    await idle()
  }
  await userEvent.click(labelled("Fruit")!)
  await idle()
  log("click Fruit label", active())
  log("click Fruit label opens", shown("[data-slot=combobox-popup]"))
  await userEvent.keyboard("{Escape}")
  await idle()
  log("dialog after escape in closed combobox", shown("[data-slot=dialog-popup]"))
  if (shown("[data-slot=dialog-popup]") !== "shown") {
    await userEvent.click(q("[data-slot=dialog-trigger]")!)
    await idle()
  }
  await userEvent.click(labelled("Volume")!)
  await idle()
  log("click Volume label", active())
  await userEvent.click(labelled("Seats")!)
  await idle()
  log("click Seats label", active())

  // select in the dialog
  const trigger = () => q("[data-slot=select-trigger]")
  log("select trigger name", `${trigger()?.getAttribute("aria-labelledby") !== null || trigger()?.getAttribute("aria-label") !== null || (trigger() as HTMLButtonElement).labels?.length ? "named" : "unnamed"}`)
  await userEvent.click(trigger()!)
  await idle()
  log("select opens", shown("[data-slot=select-popup]"))
  log("select popup place", near(q("[data-slot=select-popup]"), trigger()))
  log("select popup on top", onTop(q("[data-slot=select-popup]")))
  log("select focus", active())
  await userEvent.keyboard("{Escape}")
  await idle()
  log("escape: select", shown("[data-slot=select-popup]"))
  log("escape: dialog", shown("[data-slot=dialog-popup]"))
  log("escape: focus", active())
  await userEvent.click(trigger()!)
  await idle()
  await userEvent.click(q("[data-slot=dialog-title]")!)
  await idle()
  log("outside press in dialog: select", shown("[data-slot=select-popup]"))
  log("outside press in dialog: dialog", shown("[data-slot=dialog-popup]"))
  await userEvent.click(trigger()!)
  await idle()
  await userEvent.keyboard("{ArrowDown}")
  await userEvent.keyboard("{Enter}")
  await idle()
  log("select picked", q("[data-slot=select-value]")?.textContent ?? "")
  log("select closed after pick", shown("[data-slot=select-popup]"))
  log("focus after pick", active())

  // combobox in the dialog
  const input = () => q<HTMLInputElement>("[data-slot=combobox-input]")
  await userEvent.click(input()!)
  await idle()
  log("combobox opens on click", shown("[data-slot=combobox-popup]"))
  await userEvent.clear(input()!)
  await userEvent.type(input()!, "man")
  await idle()
  log("combobox opens on typing", shown("[data-slot=combobox-popup]"))
  log("combobox items", qa("[data-slot=combobox-item]").map((item) => item.textContent).join(","))
  log("combobox popup place", near(q("[data-slot=combobox-popup]"), q("[data-slot=combobox-input-group]")))
  log("combobox popup on top", onTop(q("[data-slot=combobox-popup]")))
  await userEvent.keyboard("{ArrowDown}{Enter}")
  await idle()
  log("combobox picked", input()?.value ?? "")
  log("combobox closed after pick", shown("[data-slot=combobox-popup]"))
  log("toasts after enter in combobox", String(qa("[data-slot=toast-title]").length))
  await userEvent.keyboard("{ArrowDown}")
  await idle()
  log("combobox reopened by arrow", shown("[data-slot=combobox-popup]"))
  await userEvent.keyboard("{Escape}")
  await idle()
  log("escape: combobox", shown("[data-slot=combobox-popup]"))
  log("escape: dialog stays", shown("[data-slot=dialog-popup]"))
  log("combobox value after escape", input()?.value ?? "")

  // tooltip
  const tip = q("[data-slot=tooltip-trigger]")!
  await userEvent.hover(tip)
  await idle(900)
  log("tooltip shows", shown("[data-slot=tooltip-popup]"))
  log("tooltip place", near(q("[data-slot=tooltip-popup]"), tip))
  log("tooltip on top", onTop(q("[data-slot=tooltip-popup]")))
  log("tooltip text style", style(q("[data-slot=tooltip-popup]"), "font-size", "font-weight", "color", "cursor", "user-select", "white-space", "text-align"))
  log("addon margin", style(q("[data-slot=input-group-addon][data-align=inline-end]"), "margin-inline-end"))
  await userEvent.keyboard("{Escape}")
  await idle()
  log("escape: tooltip", shown("[data-slot=tooltip-popup]"))
  log("escape: dialog stays with tooltip", shown("[data-slot=dialog-popup]"))
  await userEvent.unhover(tip)
  await idle(200)
  if (shown("[data-slot=dialog-popup]") !== "shown") {
    await userEvent.click(q("[data-slot=dialog-trigger]")!)
    await idle()
  }

  // the other controls
  await userEvent.click(labelled("Email notifications")!)
  await idle()
  log("switch after label click", q("[data-slot=switch]")?.getAttribute("aria-checked") ?? "")
  await userEvent.click(qa("[data-slot=checkbox]")[1]!)
  await userEvent.click(qa("[data-slot=radio]")[2]!)
  await idle()
  log("checkboxes", qa("[data-slot=checkbox]").map((element) => element.getAttribute("aria-checked")).join(","))
  log("radios", qa("[data-slot=radio]").map((element) => element.getAttribute("aria-checked")).join(","))
  q<HTMLElement>("[data-slot=slider-thumb] input")?.focus()
  await userEvent.keyboard("{ArrowRight}{ArrowRight}")
  await idle()
  log("slider", q<HTMLInputElement>("[data-slot=slider-thumb] input")?.value ?? "")
  await userEvent.click(q("[data-slot=number-field-increment]")!)
  await idle()
  log("number field", q<HTMLInputElement>("[data-slot=number-field-input]")?.value ?? "")
  await userEvent.clear(q<HTMLInputElement>("[data-slot=input]")!)
  await userEvent.type(q<HTMLInputElement>("[data-slot=input]")!, "Grace")
  await idle()
  log("form data", formData("[data-slot=form]"))

  // enter in a text input submits
  await userEvent.keyboard("{Enter}")
  await idle(200)
  log("toast after enter", qa("[data-slot=toast-title]").map((title) => title.textContent).join(","))
  log("toast on top of the dialog", onTop(q("[data-slot=toast-title]")))
  log("dialog after save", shown("[data-slot=dialog-popup]"))
  log("focus after save", active())
  await userEvent.keyboard("{Escape}")
  await idle(100)
  log("escape with a toast: dialog", shown("[data-slot=dialog-popup]"))
  log("escape with a toast: focus", active())
  log("toast still there", String(qa("[data-slot=toast-title]").length))
}

it("settings: both sides, driven", async () => {
  const result = await drive(<CossSettings />, Settings, {}, script)
  console.log("ALL\n" + result.all)
  console.log(`DIFFERENCES ${result.differences.length}\n` + result.differences.join("\n"))
}, 120000)
