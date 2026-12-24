import type { Html } from "effect/ui/html"
import { Checkbox as CossCheckbox } from "@coss/ui/components/checkbox"
import { CheckboxGroup as CossCheckboxGroup } from "@coss/ui/components/checkbox-group"
import {
  Field as CossField,
  FieldItem as CossFieldItem,
  FieldLabel as CossFieldLabel
} from "@coss/ui/components/field"
import { Fieldset as CossFieldset, FieldsetLegend as CossFieldsetLegend } from "@coss/ui/components/fieldset"
import { Label as CossLabel } from "@coss/ui/components/label"
import { CheckboxGroup, Field, Fieldset } from "effect/ui/kit"
import { describe, expect, it } from "vitest"
import { Checkbox } from "#ui/checkbox"
import { CheckboxGroupRoot } from "#ui/checkbox-group"
import { FieldItem, FieldLabel, FieldRoot } from "#ui/field"
import { FieldsetLegend } from "#ui/fieldset"
import { Label } from "#ui/label"
import { parity } from "../support/parity.tsx"


const ignore = { Updated: () => undefined }

const frameworks = [
  { id: "next", name: "Next.js" },
  { id: "vite", name: "Vite" },
  { id: "astro", name: "Astro" }
]

describe("checkbox-group", () => {
  it("one ticked of three", async () => {
    const result = await parity({
      reference: (
        <CossCheckboxGroup aria-label="Select frameworks" defaultValue={["next"]}>
          {frameworks.map((framework) => (
            <CossLabel key={framework.id}>
              <CossCheckbox value={framework.id} />
              {framework.name}
            </CossLabel>
          ))}
        </CossCheckboxGroup>
      ),
      effect: (h) =>
        CheckboxGroup(h, {
          props: { value: ["next"] },
          onEmit: ignore,
          view: (checkboxGroup) =>
            CheckboxGroupRoot(h, checkboxGroup).attr("aria-label", "Select frameworks").children(
              frameworks.map((framework) =>
                Label(h).children(Checkbox(h, { key: framework.id, props: { value: framework.id } }), framework.name)
              )
            )
        })
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > label[1] > checkbox: appearance "none" is "button"",
        "div > label[1] > checkbox: text-align "start" is "center"",
        "div > label[1] > checkbox: vertical-align "baseline" is "1px"",
        "div > label[2] > checkbox: appearance "none" is "button"",
        "div > label[2] > checkbox: text-align "start" is "center"",
        "div > label[2] > checkbox: vertical-align "baseline" is "1px"",
        "div > label[3] > checkbox: appearance "none" is "button"",
        "div > label[3] > checkbox: text-align "start" is "center"",
        "div > label[3] > checkbox: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > label[1]: id "(generated)" is (absent)",
        "div > label[1] > checkbox: tag <span> is <button>",
        "div > label[1] > checkbox: aria-labelledby "@label[1]" is (absent)",
        "div > label[1] > checkbox: style cursor (absent) is "inherit"",
        "div > label[1] > checkbox: style vertical-align (absent) is "1px"",
        "div > label[1] > checkbox: tabindex "0" is (absent)",
        "div > label[1] > checkbox: type (absent) is "button"",
        "div > label[1] > checkbox > checkbox-indicator: aria-hidden (absent) is "true"",
        "div > label[2]: id "(generated)" is (absent)",
        "div > label[2] > checkbox: tag <span> is <button>",
        "div > label[2] > checkbox: aria-labelledby "@label[2]" is (absent)",
        "div > label[2] > checkbox: style cursor (absent) is "inherit"",
        "div > label[2] > checkbox: style vertical-align (absent) is "1px"",
        "div > label[2] > checkbox: tabindex "0" is (absent)",
        "div > label[2] > checkbox: type (absent) is "button"",
        "div > label[3]: id "(generated)" is (absent)",
        "div > label[3] > checkbox: tag <span> is <button>",
        "div > label[3] > checkbox: aria-labelledby "@label[3]" is (absent)",
        "div > label[3] > checkbox: style cursor (absent) is "inherit"",
        "div > label[3] > checkbox: style vertical-align (absent) is "1px"",
        "div > label[3] > checkbox: tabindex "0" is (absent)",
        "div > label[3] > checkbox: type (absent) is "button"",
      ]
    `)
  })

  it("a disabled member", async () => {
    const result = await parity({
      reference: (
        <CossCheckboxGroup aria-label="Select frameworks" defaultValue={["next"]}>
          {frameworks.map((framework) => (
            <CossLabel key={framework.id}>
              <CossCheckbox disabled={framework.id === "vite"} value={framework.id} />
              {framework.name}
            </CossLabel>
          ))}
        </CossCheckboxGroup>
      ),
      effect: (h) =>
        CheckboxGroup(h, {
          props: { value: ["next"] },
          onEmit: ignore,
          view: (checkboxGroup) =>
            CheckboxGroupRoot(h, checkboxGroup).attr("aria-label", "Select frameworks").children(
              frameworks.map((framework) =>
                Label(h).children(
                  Checkbox(h, {
                    key: framework.id,
                    props: { value: framework.id, disabled: framework.id === "vite" }
                  }),
                  framework.name
                )
              )
            )
        })
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > label[1] > checkbox: appearance "none" is "button"",
        "div > label[1] > checkbox: text-align "start" is "center"",
        "div > label[1] > checkbox: vertical-align "baseline" is "1px"",
        "div > label[2] > checkbox: appearance "none" is "button"",
        "div > label[2] > checkbox: text-align "start" is "center"",
        "div > label[2] > checkbox: vertical-align "baseline" is "1px"",
        "div > label[3] > checkbox: appearance "none" is "button"",
        "div > label[3] > checkbox: text-align "start" is "center"",
        "div > label[3] > checkbox: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > label[1]: id "(generated)" is (absent)",
        "div > label[1] > checkbox: tag <span> is <button>",
        "div > label[1] > checkbox: aria-labelledby "@label[1]" is (absent)",
        "div > label[1] > checkbox: style cursor (absent) is "inherit"",
        "div > label[1] > checkbox: style vertical-align (absent) is "1px"",
        "div > label[1] > checkbox: tabindex "0" is (absent)",
        "div > label[1] > checkbox: type (absent) is "button"",
        "div > label[1] > checkbox > checkbox-indicator: aria-hidden (absent) is "true"",
        "div > label[2]: id "(generated)" is (absent)",
        "div > label[2] > checkbox: tag <span> is <button>",
        "div > label[2] > checkbox: aria-disabled "true" is (absent)",
        "div > label[2] > checkbox: aria-labelledby "@label[2]" is (absent)",
        "div > label[2] > checkbox: disabled (absent) is """,
        "div > label[2] > checkbox: style vertical-align (absent) is "1px"",
        "div > label[2] > checkbox: tabindex "-1" is (absent)",
        "div > label[2] > checkbox: type (absent) is "button"",
        "div > label[3]: id "(generated)" is (absent)",
        "div > label[3] > checkbox: tag <span> is <button>",
        "div > label[3] > checkbox: aria-labelledby "@label[3]" is (absent)",
        "div > label[3] > checkbox: style cursor (absent) is "inherit"",
        "div > label[3] > checkbox: style vertical-align (absent) is "1px"",
        "div > label[3] > checkbox: tabindex "0" is (absent)",
        "div > label[3] > checkbox: type (absent) is "button"",
      ]
    `)
  })

  it("disabled group with a class", async () => {
    const result = await parity({
      reference: (
        <CossCheckboxGroup aria-label="Select frameworks" className="flex-row" disabled value={["vite"]}>
          {frameworks.map((framework) => (
            <CossLabel key={framework.id}>
              <CossCheckbox value={framework.id} />
              {framework.name}
            </CossLabel>
          ))}
        </CossCheckboxGroup>
      ),
      effect: (h) =>
        CheckboxGroup(h, {
          props: { value: ["vite"], disabled: true },
          onEmit: ignore,
          view: (checkboxGroup) =>
            CheckboxGroupRoot(h, checkboxGroup, { class: "flex-row" }).attr("aria-label", "Select frameworks").children(
              frameworks.map((framework) =>
                Label(h).children(Checkbox(h, { key: framework.id, props: { value: framework.id } }), framework.name)
              )
            )
        })
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > label[1] > checkbox: appearance "none" is "button"",
        "div > label[1] > checkbox: text-align "start" is "center"",
        "div > label[1] > checkbox: vertical-align "baseline" is "1px"",
        "div > label[2] > checkbox: appearance "none" is "button"",
        "div > label[2] > checkbox: text-align "start" is "center"",
        "div > label[2] > checkbox: vertical-align "baseline" is "1px"",
        "div > label[3] > checkbox: appearance "none" is "button"",
        "div > label[3] > checkbox: text-align "start" is "center"",
        "div > label[3] > checkbox: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > label[1]: id "(generated)" is (absent)",
        "div > label[1] > checkbox: tag <span> is <button>",
        "div > label[1] > checkbox: aria-disabled "true" is (absent)",
        "div > label[1] > checkbox: aria-labelledby "@label[1]" is (absent)",
        "div > label[1] > checkbox: disabled (absent) is """,
        "div > label[1] > checkbox: style vertical-align (absent) is "1px"",
        "div > label[1] > checkbox: tabindex "-1" is (absent)",
        "div > label[1] > checkbox: type (absent) is "button"",
        "div > label[2]: id "(generated)" is (absent)",
        "div > label[2] > checkbox: tag <span> is <button>",
        "div > label[2] > checkbox: aria-disabled "true" is (absent)",
        "div > label[2] > checkbox: aria-labelledby "@label[2]" is (absent)",
        "div > label[2] > checkbox: disabled (absent) is """,
        "div > label[2] > checkbox: style vertical-align (absent) is "1px"",
        "div > label[2] > checkbox: tabindex "-1" is (absent)",
        "div > label[2] > checkbox: type (absent) is "button"",
        "div > label[2] > checkbox > checkbox-indicator: aria-hidden (absent) is "true"",
        "div > label[3]: id "(generated)" is (absent)",
        "div > label[3] > checkbox: tag <span> is <button>",
        "div > label[3] > checkbox: aria-disabled "true" is (absent)",
        "div > label[3] > checkbox: aria-labelledby "@label[3]" is (absent)",
        "div > label[3] > checkbox: disabled (absent) is """,
        "div > label[3] > checkbox: style vertical-align (absent) is "1px"",
        "div > label[3] > checkbox: tabindex "-1" is (absent)",
        "div > label[3] > checkbox: type (absent) is "button"",
      ]
    `)
  })

  const parentCase = (value: ReadonlyArray<string>) => ({
    reference: (
      <CossCheckboxGroup
        allValues={frameworks.map((framework) => framework.id)}
        aria-labelledby="frameworks-caption"
        value={[...value]}
      >
        <CossLabel id="frameworks-caption">
          <CossCheckbox name="frameworks" parent />
          Frameworks
        </CossLabel>
        {frameworks.map((framework) => (
          <CossLabel className="ms-4" key={framework.id}>
            <CossCheckbox value={framework.id} />
            {framework.name}
          </CossLabel>
        ))}
      </CossCheckboxGroup>
    ),
    effect: (h: Html.H<never>) =>
      CheckboxGroup(h, {
        props: { value, allValues: frameworks.map((framework) => framework.id) },
        onEmit: ignore,
        view: (checkboxGroup) =>
          CheckboxGroupRoot(h, checkboxGroup).attr("aria-labelledby", "frameworks-caption").children(
            Label(h).attr("id", "frameworks-caption").children(
              Checkbox(h, { key: "parent", props: { parent: true, name: "frameworks" } }),
              "Frameworks"
            ),
            frameworks.map((framework) =>
              Label(h, { class: "ms-4" }).children(
                Checkbox(h, { key: framework.id, props: { value: framework.id } }),
                framework.name
              )
            )
          )
      })
  })

  it("parent, none ticked", async () => {
    const result = await parity(parentCase([]))
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > label[1] > checkbox: appearance "none" is "button"",
        "div > label[1] > checkbox: text-align "start" is "center"",
        "div > label[1] > checkbox: vertical-align "baseline" is "1px"",
        "div > label[2] > checkbox: appearance "none" is "button"",
        "div > label[2] > checkbox: text-align "start" is "center"",
        "div > label[2] > checkbox: vertical-align "baseline" is "1px"",
        "div > label[3] > checkbox: appearance "none" is "button"",
        "div > label[3] > checkbox: text-align "start" is "center"",
        "div > label[3] > checkbox: vertical-align "baseline" is "1px"",
        "div > label[4] > checkbox: appearance "none" is "button"",
        "div > label[4] > checkbox: text-align "start" is "center"",
        "div > label[4] > checkbox: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > label[1] > checkbox: tag <span> is <button>",
        "div > label[1] > checkbox: aria-labelledby "@label[1]" is (absent)",
        "div > label[1] > checkbox: id "(generated)" is (absent)",
        "div > label[1] > checkbox: style cursor (absent) is "inherit"",
        "div > label[1] > checkbox: style vertical-align (absent) is "1px"",
        "div > label[1] > checkbox: tabindex "0" is (absent)",
        "div > label[1] > checkbox: type (absent) is "button"",
        "div > label[2]: id "(generated)" is (absent)",
        "div > label[2] > checkbox: tag <span> is <button>",
        "div > label[2] > checkbox: aria-labelledby "@label[2]" is (absent)",
        "div > label[2] > checkbox: style cursor (absent) is "inherit"",
        "div > label[2] > checkbox: style vertical-align (absent) is "1px"",
        "div > label[2] > checkbox: tabindex "0" is (absent)",
        "div > label[2] > checkbox: type (absent) is "button"",
        "div > label[3]: id "(generated)" is (absent)",
        "div > label[3] > checkbox: tag <span> is <button>",
        "div > label[3] > checkbox: aria-labelledby "@label[3]" is (absent)",
        "div > label[3] > checkbox: style cursor (absent) is "inherit"",
        "div > label[3] > checkbox: style vertical-align (absent) is "1px"",
        "div > label[3] > checkbox: tabindex "0" is (absent)",
        "div > label[3] > checkbox: type (absent) is "button"",
        "div > label[4]: id "(generated)" is (absent)",
        "div > label[4] > checkbox: tag <span> is <button>",
        "div > label[4] > checkbox: aria-labelledby "@label[4]" is (absent)",
        "div > label[4] > checkbox: style cursor (absent) is "inherit"",
        "div > label[4] > checkbox: style vertical-align (absent) is "1px"",
        "div > label[4] > checkbox: tabindex "0" is (absent)",
        "div > label[4] > checkbox: type (absent) is "button"",
      ]
    `)
  })

  it("parent, some ticked", async () => {
    const result = await parity(parentCase(["vite"]))
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > label[1] > checkbox: appearance "none" is "button"",
        "div > label[1] > checkbox: text-align "start" is "center"",
        "div > label[1] > checkbox: vertical-align "baseline" is "1px"",
        "div > label[2] > checkbox: appearance "none" is "button"",
        "div > label[2] > checkbox: text-align "start" is "center"",
        "div > label[2] > checkbox: vertical-align "baseline" is "1px"",
        "div > label[3] > checkbox: appearance "none" is "button"",
        "div > label[3] > checkbox: text-align "start" is "center"",
        "div > label[3] > checkbox: vertical-align "baseline" is "1px"",
        "div > label[4] > checkbox: appearance "none" is "button"",
        "div > label[4] > checkbox: text-align "start" is "center"",
        "div > label[4] > checkbox: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > label[1] > checkbox: tag <span> is <button>",
        "div > label[1] > checkbox: aria-labelledby "@label[1]" is (absent)",
        "div > label[1] > checkbox: id "(generated)" is (absent)",
        "div > label[1] > checkbox: style cursor (absent) is "inherit"",
        "div > label[1] > checkbox: style vertical-align (absent) is "1px"",
        "div > label[1] > checkbox: tabindex "0" is (absent)",
        "div > label[1] > checkbox: type (absent) is "button"",
        "div > label[1] > checkbox > checkbox-indicator: aria-hidden (absent) is "true"",
        "div > label[2]: id "(generated)" is (absent)",
        "div > label[2] > checkbox: tag <span> is <button>",
        "div > label[2] > checkbox: aria-labelledby "@label[2]" is (absent)",
        "div > label[2] > checkbox: style cursor (absent) is "inherit"",
        "div > label[2] > checkbox: style vertical-align (absent) is "1px"",
        "div > label[2] > checkbox: tabindex "0" is (absent)",
        "div > label[2] > checkbox: type (absent) is "button"",
        "div > label[3]: id "(generated)" is (absent)",
        "div > label[3] > checkbox: tag <span> is <button>",
        "div > label[3] > checkbox: aria-labelledby "@label[3]" is (absent)",
        "div > label[3] > checkbox: style cursor (absent) is "inherit"",
        "div > label[3] > checkbox: style vertical-align (absent) is "1px"",
        "div > label[3] > checkbox: tabindex "0" is (absent)",
        "div > label[3] > checkbox: type (absent) is "button"",
        "div > label[3] > checkbox > checkbox-indicator: aria-hidden (absent) is "true"",
        "div > label[4]: id "(generated)" is (absent)",
        "div > label[4] > checkbox: tag <span> is <button>",
        "div > label[4] > checkbox: aria-labelledby "@label[4]" is (absent)",
        "div > label[4] > checkbox: style cursor (absent) is "inherit"",
        "div > label[4] > checkbox: style vertical-align (absent) is "1px"",
        "div > label[4] > checkbox: tabindex "0" is (absent)",
        "div > label[4] > checkbox: type (absent) is "button"",
      ]
    `)
  })

  it("parent, all ticked", async () => {
    const result = await parity(parentCase(["next", "vite", "astro"]))
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > label[1] > checkbox: appearance "none" is "button"",
        "div > label[1] > checkbox: text-align "start" is "center"",
        "div > label[1] > checkbox: vertical-align "baseline" is "1px"",
        "div > label[2] > checkbox: appearance "none" is "button"",
        "div > label[2] > checkbox: text-align "start" is "center"",
        "div > label[2] > checkbox: vertical-align "baseline" is "1px"",
        "div > label[3] > checkbox: appearance "none" is "button"",
        "div > label[3] > checkbox: text-align "start" is "center"",
        "div > label[3] > checkbox: vertical-align "baseline" is "1px"",
        "div > label[4] > checkbox: appearance "none" is "button"",
        "div > label[4] > checkbox: text-align "start" is "center"",
        "div > label[4] > checkbox: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > label[1] > checkbox: tag <span> is <button>",
        "div > label[1] > checkbox: aria-labelledby "@label[1]" is (absent)",
        "div > label[1] > checkbox: id "(generated)" is (absent)",
        "div > label[1] > checkbox: style cursor (absent) is "inherit"",
        "div > label[1] > checkbox: style vertical-align (absent) is "1px"",
        "div > label[1] > checkbox: tabindex "0" is (absent)",
        "div > label[1] > checkbox: type (absent) is "button"",
        "div > label[1] > checkbox > checkbox-indicator: aria-hidden (absent) is "true"",
        "div > label[2]: id "(generated)" is (absent)",
        "div > label[2] > checkbox: tag <span> is <button>",
        "div > label[2] > checkbox: aria-labelledby "@label[2]" is (absent)",
        "div > label[2] > checkbox: style cursor (absent) is "inherit"",
        "div > label[2] > checkbox: style vertical-align (absent) is "1px"",
        "div > label[2] > checkbox: tabindex "0" is (absent)",
        "div > label[2] > checkbox: type (absent) is "button"",
        "div > label[2] > checkbox > checkbox-indicator: aria-hidden (absent) is "true"",
        "div > label[3]: id "(generated)" is (absent)",
        "div > label[3] > checkbox: tag <span> is <button>",
        "div > label[3] > checkbox: aria-labelledby "@label[3]" is (absent)",
        "div > label[3] > checkbox: style cursor (absent) is "inherit"",
        "div > label[3] > checkbox: style vertical-align (absent) is "1px"",
        "div > label[3] > checkbox: tabindex "0" is (absent)",
        "div > label[3] > checkbox: type (absent) is "button"",
        "div > label[3] > checkbox > checkbox-indicator: aria-hidden (absent) is "true"",
        "div > label[4]: id "(generated)" is (absent)",
        "div > label[4] > checkbox: tag <span> is <button>",
        "div > label[4] > checkbox: aria-labelledby "@label[4]" is (absent)",
        "div > label[4] > checkbox: style cursor (absent) is "inherit"",
        "div > label[4] > checkbox: style vertical-align (absent) is "1px"",
        "div > label[4] > checkbox: tabindex "0" is (absent)",
        "div > label[4] > checkbox: type (absent) is "button"",
        "div > label[4] > checkbox > checkbox-indicator: aria-hidden (absent) is "true"",
      ]
    `)
  })

  it("nested groups with parents", async () => {
    const main = [
      { id: "view-dashboard", name: "View Dashboard" },
      { id: "manage-users", name: "Manage Users" },
      { id: "access-reports", name: "Access Reports" }
    ]
    const management = [
      { id: "create-user", name: "Create User" },
      { id: "edit-user", name: "Edit User" },
      { id: "delete-user", name: "Delete User" },
      { id: "assign-roles", name: "Assign Roles" }
    ]
    const mainValue = ["view-dashboard"]
    const managementValue = ["edit-user"]
    const result = await parity({
      reference: (
        <CossCheckboxGroup
          allValues={main.map((p) => p.id)}
          aria-labelledby="user-permissions-caption"
          value={mainValue}
        >
          <CossLabel id="user-permissions-caption">
            <CossCheckbox indeterminate parent />
            User Permissions
          </CossLabel>
          {main
            .filter((p) => p.id !== "manage-users")
            .map((p) => (
              <CossLabel className="ms-4" key={p.id}>
                <CossCheckbox value={p.id} />
                {p.name}
              </CossLabel>
            ))}
          <CossCheckboxGroup
            allValues={management.map((p) => p.id)}
            aria-labelledby="manage-users-caption"
            className="ms-4"
            value={managementValue}
          >
            <CossLabel id="manage-users-caption">
              <CossCheckbox parent />
              Manage Users
            </CossLabel>
            {management.map((p) => (
              <CossLabel className="ms-4" key={p.id}>
                <CossCheckbox value={p.id} />
                {p.name}
              </CossLabel>
            ))}
          </CossCheckboxGroup>
        </CossCheckboxGroup>
      ),
      effect: (h) =>
        CheckboxGroup(h, {
          key: "main",
          props: { value: mainValue, allValues: main.map((p) => p.id) },
          onEmit: ignore,
          view: (outerGroup) =>
            CheckboxGroupRoot(h, outerGroup).attr("aria-labelledby", "user-permissions-caption").children(
              Label(h).attr("id", "user-permissions-caption").children(
                Checkbox(h, { key: "parent", props: { parent: true, indeterminate: true } }),
                "User Permissions"
              ),
              main
                .filter((p) => p.id !== "manage-users")
                .map((p) => Label(h, { class: "ms-4" }).children(Checkbox(h, { key: p.id, props: { value: p.id } }), p.name)),
              CheckboxGroup(h, {
                key: "management",
                props: { value: managementValue, allValues: management.map((p) => p.id) },
                onEmit: ignore,
                view: (innerGroup) =>
                  CheckboxGroupRoot(h, innerGroup, { class: "ms-4" })
                    .attr("aria-labelledby", "manage-users-caption")
                    .children(
                      Label(h).attr("id", "manage-users-caption").children(
                        Checkbox(h, { key: "parent", props: { parent: true } }),
                        "Manage Users"
                      ),
                      management.map((p) =>
                        Label(h, { class: "ms-4" }).children(Checkbox(h, { key: p.id, props: { value: p.id } }), p.name)
                      )
                    )
              })
            )
        })
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "div > label[1] > checkbox: appearance "none" is "button"",
        "div > label[1] > checkbox: text-align "start" is "center"",
        "div > label[1] > checkbox: vertical-align "baseline" is "1px"",
        "div > label[2] > checkbox: appearance "none" is "button"",
        "div > label[2] > checkbox: text-align "start" is "center"",
        "div > label[2] > checkbox: vertical-align "baseline" is "1px"",
        "div > label[3] > checkbox: appearance "none" is "button"",
        "div > label[3] > checkbox: text-align "start" is "center"",
        "div > label[3] > checkbox: vertical-align "baseline" is "1px"",
        "div > div > label[1] > checkbox: appearance "none" is "button"",
        "div > div > label[1] > checkbox: text-align "start" is "center"",
        "div > div > label[1] > checkbox: vertical-align "baseline" is "1px"",
        "div > div > label[2] > checkbox: appearance "none" is "button"",
        "div > div > label[2] > checkbox: text-align "start" is "center"",
        "div > div > label[2] > checkbox: vertical-align "baseline" is "1px"",
        "div > div > label[3] > checkbox: appearance "none" is "button"",
        "div > div > label[3] > checkbox: text-align "start" is "center"",
        "div > div > label[3] > checkbox: vertical-align "baseline" is "1px"",
        "div > div > label[4] > checkbox: appearance "none" is "button"",
        "div > div > label[4] > checkbox: text-align "start" is "center"",
        "div > div > label[4] > checkbox: vertical-align "baseline" is "1px"",
        "div > div > label[5] > checkbox: appearance "none" is "button"",
        "div > div > label[5] > checkbox: text-align "start" is "center"",
        "div > div > label[5] > checkbox: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "div > label[1] > checkbox: tag <span> is <button>",
        "div > label[1] > checkbox: aria-labelledby "@label[1]" is (absent)",
        "div > label[1] > checkbox: id "(generated)" is (absent)",
        "div > label[1] > checkbox: style cursor (absent) is "inherit"",
        "div > label[1] > checkbox: style vertical-align (absent) is "1px"",
        "div > label[1] > checkbox: tabindex "0" is (absent)",
        "div > label[1] > checkbox: type (absent) is "button"",
        "div > label[1] > checkbox > checkbox-indicator: aria-hidden (absent) is "true"",
        "div > label[2]: id "(generated)" is (absent)",
        "div > label[2] > checkbox: tag <span> is <button>",
        "div > label[2] > checkbox: aria-labelledby "@label[2]" is (absent)",
        "div > label[2] > checkbox: style cursor (absent) is "inherit"",
        "div > label[2] > checkbox: style vertical-align (absent) is "1px"",
        "div > label[2] > checkbox: tabindex "0" is (absent)",
        "div > label[2] > checkbox: type (absent) is "button"",
        "div > label[2] > checkbox > checkbox-indicator: aria-hidden (absent) is "true"",
        "div > label[3]: id "(generated)" is (absent)",
        "div > label[3] > checkbox: tag <span> is <button>",
        "div > label[3] > checkbox: aria-labelledby "@label[3]" is (absent)",
        "div > label[3] > checkbox: style cursor (absent) is "inherit"",
        "div > label[3] > checkbox: style vertical-align (absent) is "1px"",
        "div > label[3] > checkbox: tabindex "0" is (absent)",
        "div > label[3] > checkbox: type (absent) is "button"",
        "div > div > label[1] > checkbox: tag <span> is <button>",
        "div > div > label[1] > checkbox: aria-labelledby "@label[1]" is (absent)",
        "div > div > label[1] > checkbox: id "(generated)" is (absent)",
        "div > div > label[1] > checkbox: style cursor (absent) is "inherit"",
        "div > div > label[1] > checkbox: style vertical-align (absent) is "1px"",
        "div > div > label[1] > checkbox: tabindex "0" is (absent)",
        "div > div > label[1] > checkbox: type (absent) is "button"",
        "div > div > label[1] > checkbox > checkbox-indicator: aria-hidden (absent) is "true"",
        "div > div > label[2]: id "(generated)" is (absent)",
        "div > div > label[2] > checkbox: tag <span> is <button>",
        "div > div > label[2] > checkbox: aria-labelledby "@label[2]" is (absent)",
        "div > div > label[2] > checkbox: style cursor (absent) is "inherit"",
        "div > div > label[2] > checkbox: style vertical-align (absent) is "1px"",
        "div > div > label[2] > checkbox: tabindex "0" is (absent)",
        "div > div > label[2] > checkbox: type (absent) is "button"",
        "div > div > label[3]: id "(generated)" is (absent)",
        "div > div > label[3] > checkbox: tag <span> is <button>",
        "div > div > label[3] > checkbox: aria-labelledby "@label[3]" is (absent)",
        "div > div > label[3] > checkbox: style cursor (absent) is "inherit"",
        "div > div > label[3] > checkbox: style vertical-align (absent) is "1px"",
        "div > div > label[3] > checkbox: tabindex "0" is (absent)",
        "div > div > label[3] > checkbox: type (absent) is "button"",
        "div > div > label[3] > checkbox > checkbox-indicator: aria-hidden (absent) is "true"",
        "div > div > label[4]: id "(generated)" is (absent)",
        "div > div > label[4] > checkbox: tag <span> is <button>",
        "div > div > label[4] > checkbox: aria-labelledby "@label[4]" is (absent)",
        "div > div > label[4] > checkbox: style cursor (absent) is "inherit"",
        "div > div > label[4] > checkbox: style vertical-align (absent) is "1px"",
        "div > div > label[4] > checkbox: tabindex "0" is (absent)",
        "div > div > label[4] > checkbox: type (absent) is "button"",
        "div > div > label[5]: id "(generated)" is (absent)",
        "div > div > label[5] > checkbox: tag <span> is <button>",
        "div > div > label[5] > checkbox: aria-labelledby "@label[5]" is (absent)",
        "div > div > label[5] > checkbox: style cursor (absent) is "inherit"",
        "div > div > label[5] > checkbox: style vertical-align (absent) is "1px"",
        "div > div > label[5] > checkbox: tabindex "0" is (absent)",
        "div > div > label[5] > checkbox: type (absent) is "button"",
      ]
    `)
  })

  it("in a field drawn as a fieldset with a legend", async () => {
    const result = await parity({
      reference: (
        <CossField name="frameworks" render={(props) => <CossFieldset {...props} />}>
          <CossFieldsetLegend className="font-medium text-sm">Frameworks</CossFieldsetLegend>
          <CossCheckboxGroup defaultValue={["next"]}>
            {frameworks.map((framework) => (
              <CossFieldItem key={framework.id}>
                <CossFieldLabel>
                  <CossCheckbox value={framework.id} />
                  {framework.name}
                </CossFieldLabel>
              </CossFieldItem>
            ))}
          </CossCheckboxGroup>
        </CossField>
      ),
      effect: (h) =>
        Field(h, {
          props: { filled: true },
          view: (field) =>
            Fieldset(h, {
              props: {},
              view: (fieldset) =>
                FieldRoot(h, field, { element: fieldset.root(h.fieldset) }).children(
                  FieldsetLegend(h, fieldset, { class: "font-medium text-sm" }).children("Frameworks"),
                  CheckboxGroup(h, {
                    props: { value: ["next"], name: "frameworks" },
                    onEmit: ignore,
                    view: (checkboxGroup) =>
                      CheckboxGroupRoot(h, checkboxGroup, { element: field.focusWithin(h.div) }).children(
                        frameworks.map((framework) =>
                          FieldItem(h, field).children(
                            FieldLabel(h, field, { for: null }).children(
                              Checkbox(h, {
                                key: framework.id,
                                props: { value: framework.id },
                                element: field.member(h.button)
                              }),
                              framework.name
                            )
                          )
                        )
                      )
                  })
                )
            })
        })
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "field > div > field-item[1] > field-label > checkbox: appearance "none" is "button"",
        "field > div > field-item[1] > field-label > checkbox: text-align "start" is "center"",
        "field > div > field-item[1] > field-label > checkbox: vertical-align "baseline" is "1px"",
        "field > div > field-item[2] > field-label > checkbox: appearance "none" is "button"",
        "field > div > field-item[2] > field-label > checkbox: text-align "start" is "center"",
        "field > div > field-item[2] > field-label > checkbox: vertical-align "baseline" is "1px"",
        "field > div > field-item[3] > field-label > checkbox: appearance "none" is "button"",
        "field > div > field-item[3] > field-label > checkbox: text-align "start" is "center"",
        "field > div > field-item[3] > field-label > checkbox: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "field > div > field-item[1] > field-label: for "(missing)" is (absent)",
        "field > div > field-item[1] > field-label: id "(generated)" is (absent)",
        "field > div > field-item[1] > field-label > checkbox: tag <span> is <button>",
        "field > div > field-item[1] > field-label > checkbox: aria-labelledby "@field-label" is (absent)",
        "field > div > field-item[1] > field-label > checkbox: style cursor (absent) is "inherit"",
        "field > div > field-item[1] > field-label > checkbox: style vertical-align (absent) is "1px"",
        "field > div > field-item[1] > field-label > checkbox: tabindex "0" is (absent)",
        "field > div > field-item[1] > field-label > checkbox: type (absent) is "button"",
        "field > div > field-item[1] > field-label > checkbox > checkbox-indicator: aria-hidden (absent) is "true"",
        "field > div > field-item[1] > field-label > checkbox > checkbox-indicator: data-filled "" is (absent)",
        "field > div > field-item[2] > field-label: for "(missing)" is (absent)",
        "field > div > field-item[2] > field-label: id "(generated)" is (absent)",
        "field > div > field-item[2] > field-label > checkbox: tag <span> is <button>",
        "field > div > field-item[2] > field-label > checkbox: aria-labelledby "@field-label" is (absent)",
        "field > div > field-item[2] > field-label > checkbox: style cursor (absent) is "inherit"",
        "field > div > field-item[2] > field-label > checkbox: style vertical-align (absent) is "1px"",
        "field > div > field-item[2] > field-label > checkbox: tabindex "0" is (absent)",
        "field > div > field-item[2] > field-label > checkbox: type (absent) is "button"",
        "field > div > field-item[3] > field-label: for "(missing)" is (absent)",
        "field > div > field-item[3] > field-label: id "(generated)" is (absent)",
        "field > div > field-item[3] > field-label > checkbox: tag <span> is <button>",
        "field > div > field-item[3] > field-label > checkbox: aria-labelledby "@field-label" is (absent)",
        "field > div > field-item[3] > field-label > checkbox: style cursor (absent) is "inherit"",
        "field > div > field-item[3] > field-label > checkbox: style vertical-align (absent) is "1px"",
        "field > div > field-item[3] > field-label > checkbox: tabindex "0" is (absent)",
        "field > div > field-item[3] > field-label > checkbox: type (absent) is "button"",
      ]
    `)
  })

  it("in an invalid field", async () => {
    const result = await parity({
      reference: (
        <CossField invalid>
          <CossCheckboxGroup defaultValue={["next"]}>
            {frameworks.map((framework) => (
              <CossFieldItem key={framework.id}>
                <CossFieldLabel>
                  <CossCheckbox value={framework.id} />
                  {framework.name}
                </CossFieldLabel>
              </CossFieldItem>
            ))}
          </CossCheckboxGroup>
        </CossField>
      ),
      effect: (h) =>
        Field(h, {
          props: { filled: true, invalid: true },
          view: (field) =>
            FieldRoot(h, field).children(
              CheckboxGroup(h, {
                props: { value: ["next"] },
                onEmit: ignore,
                view: (checkboxGroup) =>
                  CheckboxGroupRoot(h, checkboxGroup, { element: field.focusWithin(h.div) }).children(
                    frameworks.map((framework) =>
                      FieldItem(h, field).children(
                        FieldLabel(h, field, { for: null }).children(
                          Checkbox(h, {
                            key: framework.id,
                            props: { value: framework.id },
                            element: field.member(h.button)
                          }),
                          framework.name
                        )
                      )
                    )
                  )
              })
            )
        })
    })
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "field > div > field-item[1] > field-label > checkbox: appearance "none" is "button"",
        "field > div > field-item[1] > field-label > checkbox: text-align "start" is "center"",
        "field > div > field-item[1] > field-label > checkbox: vertical-align "baseline" is "1px"",
        "field > div > field-item[2] > field-label > checkbox: appearance "none" is "button"",
        "field > div > field-item[2] > field-label > checkbox: text-align "start" is "center"",
        "field > div > field-item[2] > field-label > checkbox: vertical-align "baseline" is "1px"",
        "field > div > field-item[3] > field-label > checkbox: appearance "none" is "button"",
        "field > div > field-item[3] > field-label > checkbox: text-align "start" is "center"",
        "field > div > field-item[3] > field-label > checkbox: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "field > div > field-item[1] > field-label: for "(missing)" is (absent)",
        "field > div > field-item[1] > field-label: id "(generated)" is (absent)",
        "field > div > field-item[1] > field-label > checkbox: tag <span> is <button>",
        "field > div > field-item[1] > field-label > checkbox: aria-describedby (absent) is "(missing)"",
        "field > div > field-item[1] > field-label > checkbox: aria-labelledby "@field-label" is (absent)",
        "field > div > field-item[1] > field-label > checkbox: style cursor (absent) is "inherit"",
        "field > div > field-item[1] > field-label > checkbox: style vertical-align (absent) is "1px"",
        "field > div > field-item[1] > field-label > checkbox: tabindex "0" is (absent)",
        "field > div > field-item[1] > field-label > checkbox: type (absent) is "button"",
        "field > div > field-item[1] > field-label > checkbox > checkbox-indicator: aria-hidden (absent) is "true"",
        "field > div > field-item[1] > field-label > checkbox > checkbox-indicator: data-filled "" is (absent)",
        "field > div > field-item[1] > field-label > checkbox > checkbox-indicator: data-invalid "" is (absent)",
        "field > div > field-item[2] > field-label: for "(missing)" is (absent)",
        "field > div > field-item[2] > field-label: id "(generated)" is (absent)",
        "field > div > field-item[2] > field-label > checkbox: tag <span> is <button>",
        "field > div > field-item[2] > field-label > checkbox: aria-describedby (absent) is "(missing)"",
        "field > div > field-item[2] > field-label > checkbox: aria-labelledby "@field-label" is (absent)",
        "field > div > field-item[2] > field-label > checkbox: style cursor (absent) is "inherit"",
        "field > div > field-item[2] > field-label > checkbox: style vertical-align (absent) is "1px"",
        "field > div > field-item[2] > field-label > checkbox: tabindex "0" is (absent)",
        "field > div > field-item[2] > field-label > checkbox: type (absent) is "button"",
        "field > div > field-item[3] > field-label: for "(missing)" is (absent)",
        "field > div > field-item[3] > field-label: id "(generated)" is (absent)",
        "field > div > field-item[3] > field-label > checkbox: tag <span> is <button>",
        "field > div > field-item[3] > field-label > checkbox: aria-describedby (absent) is "(missing)"",
        "field > div > field-item[3] > field-label > checkbox: aria-labelledby "@field-label" is (absent)",
        "field > div > field-item[3] > field-label > checkbox: style cursor (absent) is "inherit"",
        "field > div > field-item[3] > field-label > checkbox: style vertical-align (absent) is "1px"",
        "field > div > field-item[3] > field-label > checkbox: tabindex "0" is (absent)",
        "field > div > field-item[3] > field-label > checkbox: type (absent) is "button"",
      ]
    `)
  })

  const inField = {
    reference: (
      <CossField name="frameworks">
        <CossCheckboxGroup aria-label="Frameworks" defaultValue={["next"]}>
          {frameworks.map((framework) => (
            <CossFieldItem key={framework.id}>
              <CossFieldLabel>
                <CossCheckbox value={framework.id} />
                {framework.name}
              </CossFieldLabel>
            </CossFieldItem>
          ))}
        </CossCheckboxGroup>
      </CossField>
    ),
    effect: (h: Html.H<never>) =>
      Field(h, {
        props: { filled: true },
        view: (field) =>
          FieldRoot(h, field).children(
            CheckboxGroup(h, {
              props: { value: ["next"], name: "frameworks" },
              onEmit: ignore,
              view: (checkboxGroup) =>
                CheckboxGroupRoot(h, checkboxGroup, { element: field.focusWithin(h.div) })
                  .attr("aria-label", "Frameworks")
                  .children(
                    frameworks.map((framework) =>
                      FieldItem(h, field).children(
                        FieldLabel(h, field, { for: null }).children(
                          Checkbox(h, {
                            key: framework.id,
                            props: { value: framework.id },
                            element: field.member(h.button)
                          }),
                          framework.name
                        )
                      )
                    )
                  )
            })
          )
      })
  }
  const focusCheckbox = (body: HTMLElement) => {
    body.querySelectorAll<HTMLElement>("[data-slot=checkbox]")[1]!.focus()
  }

  it("in a field, a checkbox focused", async () => {
    const result = await parity({ ...inField, interact: focusCheckbox })
    expect(result.effectHtml).toContain("data-focused")
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "field > div > field-item[1] > field-label > checkbox: appearance "none" is "button"",
        "field > div > field-item[1] > field-label > checkbox: text-align "start" is "center"",
        "field > div > field-item[1] > field-label > checkbox: vertical-align "baseline" is "1px"",
        "field > div > field-item[2] > field-label > checkbox: appearance "none" is "button"",
        "field > div > field-item[2] > field-label > checkbox: text-align "start" is "center"",
        "field > div > field-item[2] > field-label > checkbox: vertical-align "baseline" is "1px"",
        "field > div > field-item[3] > field-label > checkbox: appearance "none" is "button"",
        "field > div > field-item[3] > field-label > checkbox: text-align "start" is "center"",
        "field > div > field-item[3] > field-label > checkbox: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "field > div > field-item[1] > field-label: for "(missing)" is (absent)",
        "field > div > field-item[1] > field-label: id "(generated)" is (absent)",
        "field > div > field-item[1] > field-label > checkbox: tag <span> is <button>",
        "field > div > field-item[1] > field-label > checkbox: aria-labelledby "@field-label" is (absent)",
        "field > div > field-item[1] > field-label > checkbox: style cursor (absent) is "inherit"",
        "field > div > field-item[1] > field-label > checkbox: style vertical-align (absent) is "1px"",
        "field > div > field-item[1] > field-label > checkbox: tabindex "0" is (absent)",
        "field > div > field-item[1] > field-label > checkbox: type (absent) is "button"",
        "field > div > field-item[1] > field-label > checkbox > checkbox-indicator: aria-hidden (absent) is "true"",
        "field > div > field-item[1] > field-label > checkbox > checkbox-indicator: data-filled "" is (absent)",
        "field > div > field-item[1] > field-label > checkbox > checkbox-indicator: data-focused "" is (absent)",
        "field > div > field-item[2] > field-label: for "(missing)" is (absent)",
        "field > div > field-item[2] > field-label: id "(generated)" is (absent)",
        "field > div > field-item[2] > field-label > checkbox: tag <span> is <button>",
        "field > div > field-item[2] > field-label > checkbox: aria-labelledby "@field-label" is (absent)",
        "field > div > field-item[2] > field-label > checkbox: style cursor (absent) is "inherit"",
        "field > div > field-item[2] > field-label > checkbox: style vertical-align (absent) is "1px"",
        "field > div > field-item[2] > field-label > checkbox: tabindex "0" is (absent)",
        "field > div > field-item[2] > field-label > checkbox: type (absent) is "button"",
        "field > div > field-item[3] > field-label: for "(missing)" is (absent)",
        "field > div > field-item[3] > field-label: id "(generated)" is (absent)",
        "field > div > field-item[3] > field-label > checkbox: tag <span> is <button>",
        "field > div > field-item[3] > field-label > checkbox: aria-labelledby "@field-label" is (absent)",
        "field > div > field-item[3] > field-label > checkbox: style cursor (absent) is "inherit"",
        "field > div > field-item[3] > field-label > checkbox: style vertical-align (absent) is "1px"",
        "field > div > field-item[3] > field-label > checkbox: tabindex "0" is (absent)",
        "field > div > field-item[3] > field-label > checkbox: type (absent) is "button"",
      ]
    `)
  })

  it("in a field, focused and left", async () => {
    const result = await parity({
      ...inField,
      interact: (body) => {
        focusCheckbox(body)
        ;(document.activeElement as HTMLElement).blur()
      }
    })
    expect(result.effectHtml).toContain("data-touched")
    expect(result.design).toEqual([])
    // Follows from the kit's <button> where Base UI draws a <span>: the browser's button defaults, and the
    // inline style that puts the button on a text line where the span is.
    expect(result.rendered).toMatchInlineSnapshot(`
      [
        "field > div > field-item[1] > field-label > checkbox: appearance "none" is "button"",
        "field > div > field-item[1] > field-label > checkbox: text-align "start" is "center"",
        "field > div > field-item[1] > field-label > checkbox: vertical-align "baseline" is "1px"",
        "field > div > field-item[2] > field-label > checkbox: appearance "none" is "button"",
        "field > div > field-item[2] > field-label > checkbox: text-align "start" is "center"",
        "field > div > field-item[2] > field-label > checkbox: vertical-align "baseline" is "1px"",
        "field > div > field-item[3] > field-label > checkbox: appearance "none" is "button"",
        "field > div > field-item[3] > field-label > checkbox: text-align "start" is "center"",
        "field > div > field-item[3] > field-label > checkbox: vertical-align "baseline" is "1px"",
      ]
    `)
    expect(result.deviations).toMatchInlineSnapshot(`
      [
        "field > div > field-item[1] > field-label: for "(missing)" is (absent)",
        "field > div > field-item[1] > field-label: id "(generated)" is (absent)",
        "field > div > field-item[1] > field-label > checkbox: tag <span> is <button>",
        "field > div > field-item[1] > field-label > checkbox: aria-labelledby "@field-label" is (absent)",
        "field > div > field-item[1] > field-label > checkbox: style cursor (absent) is "inherit"",
        "field > div > field-item[1] > field-label > checkbox: style vertical-align (absent) is "1px"",
        "field > div > field-item[1] > field-label > checkbox: tabindex "0" is (absent)",
        "field > div > field-item[1] > field-label > checkbox: type (absent) is "button"",
        "field > div > field-item[1] > field-label > checkbox > checkbox-indicator: aria-hidden (absent) is "true"",
        "field > div > field-item[1] > field-label > checkbox > checkbox-indicator: data-filled "" is (absent)",
        "field > div > field-item[1] > field-label > checkbox > checkbox-indicator: data-touched "" is (absent)",
        "field > div > field-item[2] > field-label: for "(missing)" is (absent)",
        "field > div > field-item[2] > field-label: id "(generated)" is (absent)",
        "field > div > field-item[2] > field-label > checkbox: tag <span> is <button>",
        "field > div > field-item[2] > field-label > checkbox: aria-labelledby "@field-label" is (absent)",
        "field > div > field-item[2] > field-label > checkbox: style cursor (absent) is "inherit"",
        "field > div > field-item[2] > field-label > checkbox: style vertical-align (absent) is "1px"",
        "field > div > field-item[2] > field-label > checkbox: tabindex "0" is (absent)",
        "field > div > field-item[2] > field-label > checkbox: type (absent) is "button"",
        "field > div > field-item[3] > field-label: for "(missing)" is (absent)",
        "field > div > field-item[3] > field-label: id "(generated)" is (absent)",
        "field > div > field-item[3] > field-label > checkbox: tag <span> is <button>",
        "field > div > field-item[3] > field-label > checkbox: aria-labelledby "@field-label" is (absent)",
        "field > div > field-item[3] > field-label > checkbox: style cursor (absent) is "inherit"",
        "field > div > field-item[3] > field-label > checkbox: style vertical-align (absent) is "1px"",
        "field > div > field-item[3] > field-label > checkbox: tabindex "0" is (absent)",
        "field > div > field-item[3] > field-label > checkbox: type (absent) is "button"",
      ]
    `)
  })
})
