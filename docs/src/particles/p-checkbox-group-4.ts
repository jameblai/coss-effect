import { Checkbox } from "#ui/checkbox"
import { CheckboxGroupRoot } from "#ui/checkbox-group"
import { Label } from "#ui/label"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import { CheckboxGroup } from "effect/ui/kit"

const permissions = [
  { label: "View Dashboard", value: "view-dashboard" },
  { label: "Access Reports", value: "access-reports" }
]

const userPermissions = [
  { label: "Create User", value: "create-user" },
  { label: "Edit User", value: "edit-user" },
  { label: "Delete User", value: "delete-user" },
  { label: "Assign Roles", value: "assign-roles" }
]

// In the outer group, the inner group counts as one more value.
const manageUsers = "manage-users"
const allPermissions = [...permissions.map(({ value }) => value), manageUsers]
const allUserPermissions = userPermissions.map(({ value }) => value)

const ParticleMessage = UiSchema.TaggedEnum({
  UpdatedPermissions: { value: Schema.Array(Schema.String) },
  UpdatedUserPermissions: { value: Schema.Array(Schema.String) }
})

export const Particle = Html.component({
  name: "Particle",
  model: Schema.Struct({
    permissions: Schema.Array(Schema.String),
    userPermissions: Schema.Array(Schema.String)
  }),
  message: ParticleMessage
}).make({
  init: () => ({ permissions: [], userPermissions: [] }),
  update: {
    UpdatedPermissions: ($, { value }) => {
      const wereAll = $.model.userPermissions.length === allUserPermissions.length
      return $.evolve({
        permissions: value.filter((permission) => permission !== manageUsers),
        userPermissions: value.includes(manageUsers) ? allUserPermissions : wereAll ? [] : $.model.userPermissions
      })
    },
    UpdatedUserPermissions: ($, { value }) => $.evolve({ userPermissions: value })
  },
  view: (h, model) => {
    const count = model.userPermissions.length
    const all = count === allUserPermissions.length
    return CheckboxGroup(h, {
      props: { value: all ? [...model.permissions, manageUsers] : model.permissions, allValues: allPermissions },
      onEmit: { Updated: ({ value }) => ParticleMessage.UpdatedPermissions({ value }) },
      view: (group) =>
        CheckboxGroupRoot(h, group).attr("aria-labelledby", "p-checkbox-group-4-permissions").children(
          Label(h).attr("id", "p-checkbox-group-4-permissions").children(
            Checkbox(h, { key: "all", props: { parent: true, indeterminate: count > 0 && !all } }),
            "User Permissions"
          ),
          permissions.map(({ label, value }) =>
            Label(h, { class: "ms-4" }).children(Checkbox(h, { key: value, props: { value } }), label)
          ),
          CheckboxGroup(h, {
            props: { value: model.userPermissions, allValues: allUserPermissions },
            onEmit: { Updated: ({ value }) => ParticleMessage.UpdatedUserPermissions({ value }) },
            view: (userGroup) =>
              CheckboxGroupRoot(h, userGroup, { class: "ms-4" })
                .attr("aria-labelledby", "p-checkbox-group-4-manage-users")
                .children(
                  Label(h).attr("id", "p-checkbox-group-4-manage-users").children(
                    Checkbox(h, { key: "all", props: { parent: true } }),
                    "Manage Users"
                  ),
                  userPermissions.map(({ label, value }) =>
                    Label(h, { class: "ms-4" }).children(Checkbox(h, { key: value, props: { value } }), label)
                  )
                )
          })
        )
    })
  }
})
