import { Button as CossButton } from "@coss/ui/components/button"
import { Checkbox as CossCheckbox } from "@coss/ui/components/checkbox"
import { CheckboxGroup as CossCheckboxGroup } from "@coss/ui/components/checkbox-group"
import {
  Combobox as CossCombobox,
  ComboboxEmpty as CossComboboxEmpty,
  ComboboxInput as CossComboboxInput,
  ComboboxItem as CossComboboxItem,
  ComboboxList as CossComboboxList,
  ComboboxPopup as CossComboboxPopup
} from "@coss/ui/components/combobox"
import {
  Dialog as CossDialog,
  DialogClose as CossDialogClose,
  DialogDescription as CossDialogDescription,
  DialogFooter as CossDialogFooter,
  DialogHeader as CossDialogHeader,
  DialogPanel as CossDialogPanel,
  DialogPopup as CossDialogPopup,
  DialogTitle as CossDialogTitle,
  DialogTrigger as CossDialogTrigger
} from "@coss/ui/components/dialog"
import {
  Field as CossField,
  FieldDescription as CossFieldDescription,
  FieldItem as CossFieldItem,
  FieldLabel as CossFieldLabel
} from "@coss/ui/components/field"
import { Fieldset as CossFieldset, FieldsetLegend as CossFieldsetLegend } from "@coss/ui/components/fieldset"
import { Form as CossForm } from "@coss/ui/components/form"
import { Input as CossInput } from "@coss/ui/components/input"
import {
  InputGroup as CossInputGroup,
  InputGroupAddon as CossInputGroupAddon,
  InputGroupInput as CossInputGroupInput,
  InputGroupText as CossInputGroupText
} from "@coss/ui/components/input-group"
import {
  NumberField as CossNumberField,
  NumberFieldDecrement as CossNumberFieldDecrement,
  NumberFieldGroup as CossNumberFieldGroup,
  NumberFieldIncrement as CossNumberFieldIncrement,
  NumberFieldInput as CossNumberFieldInput,
  NumberFieldScrubArea as CossNumberFieldScrubArea
} from "@coss/ui/components/number-field"
import { Radio as CossRadio, RadioGroup as CossRadioGroup } from "@coss/ui/components/radio-group"
import {
  Select as CossSelect,
  SelectItem as CossSelectItem,
  SelectPopup as CossSelectPopup,
  SelectTrigger as CossSelectTrigger,
  SelectValue as CossSelectValue
} from "@coss/ui/components/select"
import { Slider as CossSlider } from "@coss/ui/components/slider"
import { Switch as CossSwitch } from "@coss/ui/components/switch"
import {
  AnchoredToastProvider as CossAnchoredToastProvider,
  ToastProvider as CossToastProvider,
  toastManager as cossToastManager
} from "@coss/ui/components/toast"
import {
  Tooltip as CossTooltip,
  TooltipPopup as CossTooltipPopup,
  TooltipTrigger as CossTooltipTrigger
} from "@coss/ui/components/tooltip"
import { Schema } from "effect"
import { UiSchema } from "effect/ui"
import { Html } from "effect/ui/html"
import {
  CheckboxGroup,
  Combobox,
  Dialog,
  Field,
  Fieldset,
  Form,
  NumberField,
  RadioGroup,
  Select,
  Tooltip
} from "effect/ui/kit"
import { InfoIcon as CossInfoIcon } from "lucide-react"
import { InfoIcon } from "#lib/icons"
import { Button } from "#ui/button"
import { Checkbox } from "#ui/checkbox"
import { CheckboxGroupRoot } from "#ui/checkbox-group"
import {
  comboboxDefaults,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxPopup
} from "#ui/combobox"
import {
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPanel,
  DialogPopup,
  DialogTitle,
  DialogTrigger
} from "#ui/dialog"
import { FieldDescription, FieldItem, FieldLabel, FieldRoot } from "#ui/field"
import { FieldsetLegend } from "#ui/fieldset"
import { FormRoot } from "#ui/form"
import { Input } from "#ui/input"
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "#ui/input-group"
import {
  NumberFieldDecrement,
  NumberFieldGroup,
  NumberFieldIncrement,
  NumberFieldInput,
  NumberFieldRoot,
  NumberFieldScrubArea
} from "#ui/number-field"
import { Radio, RadioGroupRoot } from "#ui/radio-group"
import { selectDefaults, SelectItem, SelectPopup, SelectTrigger, SelectValue } from "#ui/select"
import { Slider } from "#ui/slider"
import { Switch } from "#ui/switch"
import { AnchoredToastProvider, ToastProvider, toastManager } from "#ui/toast"
import { tooltipDefaults, TooltipPopup, TooltipTrigger } from "#ui/tooltip"

export const frameworks = [
  { label: "Next.js", value: "next" },
  { label: "Vite", value: "vite" },
  { label: "Astro", value: "astro" }
]
export const fruits = ["Apple", "Banana", "Orange", "Grape", "Mango"].map((label) => ({
  label,
  value: label.toLowerCase()
}))
export const channels = [["email", "Email"], ["sms", "SMS"], ["push", "Push"]] as const
export const plans = [["free", "Free"], ["pro", "Pro"], ["team", "Team"]] as const

export interface SettingsStart {
  readonly dialog?: boolean | undefined
  readonly select?: boolean | undefined
  readonly combobox?: boolean | undefined
  readonly tooltip?: boolean | undefined
  readonly dark?: boolean | undefined
}

// --- the coss screen ------------------------------------------------------------------------------------------------

export const CossSettings = ({ start = {} }: { readonly start?: SettingsStart }) => (
  <div className={start.dark ? "dark bg-background text-foreground" : undefined}>
    <CossToastProvider>
      <CossAnchoredToastProvider>
        <CossDialog defaultOpen={start.dialog === true}>
          <CossDialogTrigger render={<CossButton variant="outline" />}>Open settings</CossDialogTrigger>
          <CossDialogPopup className="sm:max-w-md">
            <CossDialogHeader>
              <CossDialogTitle>Settings</CossDialogTitle>
              <CossDialogDescription>Change how the workspace behaves.</CossDialogDescription>
            </CossDialogHeader>
            <CossForm
              className="contents"
              onSubmit={(event) => {
                event.preventDefault()
                cossToastManager.add({ title: "Settings saved", description: "All changes are stored." })
              }}
            >
              <CossDialogPanel className="grid gap-4">
                <CossField name="name">
                  <CossFieldLabel>Name</CossFieldLabel>
                  <CossInput defaultValue="Ada" type="text" />
                  <CossFieldDescription>Shown to your team.</CossFieldDescription>
                </CossField>
                <CossField name="site">
                  <CossFieldLabel>Website</CossFieldLabel>
                  <CossInputGroup>
                    <CossInputGroupInput defaultValue="coss.com" type="text" />
                    <CossInputGroupAddon>
                      <CossInputGroupText>https://</CossInputGroupText>
                    </CossInputGroupAddon>
                    <CossInputGroupAddon align="inline-end">
                      <CossTooltip defaultOpen={start.tooltip === true}>
                        <CossTooltipTrigger
                          render={<CossButton aria-label="About the website" size="icon-xs" variant="ghost" />}
                        >
                          <CossInfoIcon />
                        </CossTooltipTrigger>
                        <CossTooltipPopup>Used in your public profile</CossTooltipPopup>
                      </CossTooltip>
                    </CossInputGroupAddon>
                  </CossInputGroup>
                </CossField>
                <CossField name="framework">
                  <CossFieldLabel>Framework</CossFieldLabel>
                  <CossSelect defaultOpen={start.select === true} defaultValue="next" items={frameworks}>
                    <CossSelectTrigger>
                      <CossSelectValue />
                    </CossSelectTrigger>
                    <CossSelectPopup>
                      {frameworks.map(({ label, value }) => (
                        <CossSelectItem key={value} value={value}>
                          {label}
                        </CossSelectItem>
                      ))}
                    </CossSelectPopup>
                  </CossSelect>
                </CossField>
                <CossField name="fruit">
                  <CossFieldLabel>Fruit</CossFieldLabel>
                  <CossCombobox defaultOpen={start.combobox === true} defaultValue={fruits[1]!} items={fruits}>
                    <CossComboboxInput placeholder="Select a fruit" />
                    <CossComboboxPopup>
                      <CossComboboxEmpty>No fruit found.</CossComboboxEmpty>
                      <CossComboboxList>
                        {(item: (typeof fruits)[number]) => (
                          <CossComboboxItem key={item.value} value={item}>
                            {item.label}
                          </CossComboboxItem>
                        )}
                      </CossComboboxList>
                    </CossComboboxPopup>
                  </CossCombobox>
                </CossField>
                <CossField name="notifications">
                  <CossFieldLabel>
                    <CossSwitch defaultChecked />
                    Email notifications
                  </CossFieldLabel>
                </CossField>
                <CossField className="gap-2" name="channels" render={(props) => <CossFieldset {...props} />}>
                  <CossFieldsetLegend className="font-medium text-sm">Channels</CossFieldsetLegend>
                  <CossCheckboxGroup defaultValue={["email"]}>
                    {channels.map(([value, label]) => (
                      <CossFieldItem key={value}>
                        <CossFieldLabel>
                          <CossCheckbox value={value} /> {label}
                        </CossFieldLabel>
                      </CossFieldItem>
                    ))}
                  </CossCheckboxGroup>
                </CossField>
                <CossField className="gap-2" name="plan" render={(props) => <CossFieldset {...props} />}>
                  <CossFieldsetLegend className="font-medium text-sm">Plan</CossFieldsetLegend>
                  <CossRadioGroup defaultValue="pro">
                    {plans.map(([value, label]) => (
                      <CossFieldItem key={value}>
                        <CossFieldLabel>
                          <CossRadio value={value} /> {label}
                        </CossFieldLabel>
                      </CossFieldItem>
                    ))}
                  </CossRadioGroup>
                </CossField>
                <CossField className="items-stretch gap-3" name="volume">
                  <CossFieldLabel>Volume</CossFieldLabel>
                  <CossSlider defaultValue={40} />
                </CossField>
                <CossField name="seats">
                  <CossNumberField defaultValue={5} max={100} min={1}>
                    <CossNumberFieldScrubArea label="Seats" />
                    <CossNumberFieldGroup>
                      <CossNumberFieldDecrement />
                      <CossNumberFieldInput />
                      <CossNumberFieldIncrement />
                    </CossNumberFieldGroup>
                  </CossNumberField>
                </CossField>
              </CossDialogPanel>
              <CossDialogFooter>
                <CossDialogClose render={<CossButton variant="ghost" />}>Cancel</CossDialogClose>
                <CossButton type="submit">Save</CossButton>
              </CossDialogFooter>
            </CossForm>
          </CossDialogPopup>
        </CossDialog>
      </CossAnchoredToastProvider>
    </CossToastProvider>
  </div>
)

// --- the same screen with this library --------------------------------------------------------------------------------

const Message = UiSchema.TaggedEnum({
  RequestedOpenSettings: {},
  RequestedCloseSettings: {},
  UpdatedNameInput: { value: Schema.String },
  UpdatedSiteInput: { value: Schema.String },
  RequestedOpenFrameworks: {},
  RequestedCloseFrameworks: {},
  PickedFramework: { value: Schema.NullOr(Schema.String) },
  RequestedOpenFruits: {},
  RequestedCloseFruits: {},
  PickedFruit: { value: Schema.NullOr(Schema.String) },
  RequestedFruitText: { text: Schema.String },
  ToggledNotifications: { checked: Schema.Boolean },
  UpdatedChannels: { value: Schema.Array(Schema.String) },
  PickedPlan: { value: Schema.String },
  MovedVolume: { value: Schema.Number },
  UpdatedSeats: { value: Schema.NullOr(Schema.Number) },
  RequestedOpenTip: {},
  RequestedCloseTip: {},
  SubmittedSettings: { fields: Schema.Record(Schema.String, Schema.String) }
})

export const SettingsForm = Html.component({
  name: "SettingsForm",
  props: Schema.Struct({
    dialog: Schema.optional(Schema.Boolean),
    select: Schema.optional(Schema.Boolean),
    combobox: Schema.optional(Schema.Boolean),
    tooltip: Schema.optional(Schema.Boolean)
  }),
  model: Schema.Struct({
    open: Schema.Boolean,
    name: Schema.String,
    site: Schema.String,
    frameworkOpen: Schema.Boolean,
    framework: Schema.NullOr(Schema.String),
    fruitOpen: Schema.Boolean,
    fruit: Schema.NullOr(Schema.String),
    fruitText: Schema.String,
    notifications: Schema.Boolean,
    channels: Schema.Array(Schema.String),
    plan: Schema.String,
    volume: Schema.Number,
    seats: Schema.NullOr(Schema.Number),
    tip: Schema.Boolean,
    submitted: Schema.String
  }),
  message: Message
}).make({
  init: ({ props }) => ({
    open: props.dialog === true,
    name: "Ada",
    site: "coss.com",
    frameworkOpen: props.select === true,
    framework: "next",
    fruitOpen: props.combobox === true,
    fruit: "banana",
    fruitText: "Banana",
    notifications: true,
    channels: ["email"],
    plan: "pro",
    volume: 40,
    seats: 5,
    tip: props.tooltip === true,
    submitted: ""
  }),
  update: {
    RequestedOpenSettings: ($) => $.evolve({ open: true }),
    RequestedCloseSettings: ($) => $.evolve({ open: false }),
    UpdatedNameInput: ($, { value }) => $.evolve({ name: value }),
    UpdatedSiteInput: ($, { value }) => $.evolve({ site: value }),
    RequestedOpenFrameworks: ($) => $.evolve({ frameworkOpen: true }),
    RequestedCloseFrameworks: ($) => $.evolve({ frameworkOpen: false }),
    PickedFramework: ($, { value }) => $.evolve({ framework: value }),
    RequestedOpenFruits: ($) => $.evolve({ fruitOpen: true }),
    RequestedCloseFruits: ($) => $.evolve({ fruitOpen: false }),
    PickedFruit: ($, { value }) => $.evolve({ fruit: value }),
    RequestedFruitText: ($, { text }) => $.evolve({ fruitText: text }),
    ToggledNotifications: ($, { checked }) => $.evolve({ notifications: checked }),
    UpdatedChannels: ($, { value }) => $.evolve({ channels: value }),
    PickedPlan: ($, { value }) => $.evolve({ plan: value }),
    MovedVolume: ($, { value }) => $.evolve({ volume: value }),
    UpdatedSeats: ($, { value }) => $.evolve({ seats: value }),
    RequestedOpenTip: ($) => $.evolve({ tip: true }),
    RequestedCloseTip: ($) => $.evolve({ tip: false }),
    SubmittedSettings: ($, { fields }) =>
      $.evolve({ submitted: JSON.stringify(fields) }).send(toastManager, {
        _tag: "RequestedAdd",
        toast: { id: "saved", title: "Settings saved", description: "All changes are stored." }
      })
  },
  view: (h, model) =>
    Dialog(h, {
      props: { open: model.open },
      onEmit: {
        RequestedOpen: () => Message.RequestedOpenSettings(),
        RequestedClose: () => Message.RequestedCloseSettings(),
        Settled: () => undefined
      },
      view: (dialog) =>
        h.div.class("contents").children(
          Button(h, { element: DialogTrigger(h, dialog), variant: "outline" }).children("Open settings"),
          h.output.id("submitted").attr("hidden", "").children(model.submitted),
          DialogPopup(h, dialog, { class: "sm:max-w-md" })?.children(
            DialogHeader(h).children(
              DialogTitle(h, dialog).children("Settings"),
              DialogDescription(h, dialog).children("Change how the workspace behaves.")
            ),
            Form(h, {
              onEmit: { Submitted: ({ fields }) => Message.SubmittedSettings({ fields }) },
              view: (form) =>
                FormRoot(h, form, { class: "contents" }).children(
                  DialogPanel(h, {
                    class: "grid gap-4",
                    children: [
                      Field(h, {
                        key: "name",
                        props: { described: true, filled: model.name !== "" },
                        view: (field) =>
                          FieldRoot(h, field).children(
                            FieldLabel(h, field).children("Name"),
                            Input(h, {
                              element: field.control(h.input),
                              props: { value: model.name },
                              onUpdate: ({ value }) => Message.UpdatedNameInput({ value })
                            }).attrs({ name: "name", type: "text" }),
                            FieldDescription(h, field).children("Shown to your team.")
                          )
                      }),
                      Field(h, {
                        key: "site",
                        props: { filled: model.site !== "" },
                        view: (field) =>
                          FieldRoot(h, field).children(
                            FieldLabel(h, field).children("Website"),
                            InputGroup(h).children(
                              InputGroupInput(h, {
                                element: field.control(h.input),
                                props: { value: model.site },
                                onUpdate: ({ value }) => Message.UpdatedSiteInput({ value })
                              }).attrs({ name: "site", type: "text" }),
                              InputGroupAddon(h).children(InputGroupText(h).children("https://")),
                              InputGroupAddon(h, { align: "inline-end" }).children(
                                Tooltip(h, {
                                  props: { open: model.tip, ...tooltipDefaults },
                                  onEmit: {
                                    RequestedOpen: () => Message.RequestedOpenTip(),
                                    RequestedClose: () => Message.RequestedCloseTip()
                                  },
                                  view: (tooltip) =>
                                    h.div.class("contents").children(
                                      Button(h, {
                                        element: TooltipTrigger(h, tooltip),
                                        size: "icon-xs",
                                        variant: "ghost"
                                      }).attr("aria-label", "About the website").children(InfoIcon(h)),
                                      TooltipPopup(h, tooltip).children("Used in your public profile")
                                    )
                                })
                              )
                            )
                          )
                      }),
                      Field(h, {
                        key: "framework",
                        props: { filled: model.framework !== null },
                        view: (field) =>
                          Select(h, {
                            props: {
                              ...selectDefaults,
                              items: frameworks,
                              name: "framework",
                              open: model.frameworkOpen,
                              value: model.framework
                            },
                            onEmit: {
                              Picked: ({ value }) =>
                                Message.PickedFramework({ value: typeof value === "string" ? value : null }),
                              RequestedClose: () => Message.RequestedCloseFrameworks(),
                              RequestedOpen: () => Message.RequestedOpenFrameworks(),
                              Settled: () => undefined
                            },
                            view: (select) =>
                              field.focusWithin(FieldRoot(h, field)).children(
                                FieldLabel(h, field).children("Framework"),
                                SelectTrigger(h, select, { element: field.control(h.button) }).children(
                                  SelectValue(h, select)
                                ),
                                SelectPopup(h, select)?.children(
                                  frameworks.map(({ label, value }) => SelectItem(h, select, { value }).children(label))
                                )
                              )
                          })
                      }),
                      Field(h, {
                        key: "fruit",
                        props: { filled: model.fruit !== null },
                        view: (field) =>
                          Combobox(h, {
                            props: {
                              ...comboboxDefaults,
                              items: fruits,
                              name: "fruit",
                              open: model.fruitOpen,
                              value: model.fruit,
                              inputValue: model.fruitText
                            },
                            onEmit: {
                              RequestedOpen: () => Message.RequestedOpenFruits(),
                              RequestedClose: () => Message.RequestedCloseFruits(),
                              Picked: ({ value }) =>
                                Message.PickedFruit({ value: typeof value === "string" ? value : null }),
                              RequestedInputValue: ({ inputValue }) => Message.RequestedFruitText({ text: inputValue }),
                              Highlighted: () => undefined,
                              Settled: () => undefined
                            },
                            view: (combobox) =>
                              FieldRoot(h, field).children(
                                FieldLabel(h, field).children("Fruit"),
                                ComboboxInput(h, combobox, { element: field.control(h.input) }).attr(
                                  "placeholder",
                                  "Select a fruit"
                                ),
                                ComboboxPopup(h, combobox)?.children(
                                  ComboboxEmpty(h, combobox).children("No fruit found."),
                                  ComboboxList(h, combobox, {
                                    children: combobox.items.map((item) =>
                                      ComboboxItem(h, combobox, { value: item.value }).children(item.label)
                                    )
                                  })
                                )
                              )
                          })
                      }),
                      Field(h, {
                        key: "notifications",
                        props: { filled: true },
                        view: (field) =>
                          FieldRoot(h, field).children(
                            FieldLabel(h, field).children(
                              Switch(h, {
                                props: { checked: model.notifications, name: "notifications" },
                                onToggle: ({ checked }) => Message.ToggledNotifications({ checked }),
                                element: field.control(h.button)
                              }),
                              "Email notifications"
                            )
                          )
                      }),
                      Fieldset(h, {
                        key: "channels",
                        props: {},
                        view: (fieldset) =>
                          Field(h, {
                            key: "channels",
                            props: { filled: model.channels.length > 0 },
                            view: (field) =>
                              FieldRoot(h, field, { class: "gap-2", element: fieldset.root(h.fieldset) }).children(
                                FieldsetLegend(h, fieldset, { class: "font-medium text-sm" }).children("Channels"),
                                CheckboxGroup(h, {
                                  props: { value: model.channels, name: "channels" },
                                  onEmit: { Updated: ({ value }) => Message.UpdatedChannels({ value }) },
                                  view: (checkboxGroup) =>
                                    field.root(CheckboxGroupRoot(h, checkboxGroup)).children(
                                      channels.map(([value, label]) =>
                                        FieldItem(h, field).children(
                                          FieldLabel(h, field, { for: null }).children(
                                            Checkbox(h, {
                                              key: value,
                                              element: field.member(h.button),
                                              props: { value }
                                            }),
                                            " ",
                                            label
                                          )
                                        )
                                      )
                                    )
                                })
                              )
                          })
                      }),
                      Fieldset(h, {
                        key: "plan",
                        props: {},
                        view: (fieldset) =>
                          Field(h, {
                            key: "plan",
                            props: { filled: true },
                            view: (field) =>
                              FieldRoot(h, field, { class: "gap-2", element: fieldset.root(h.fieldset) }).children(
                                FieldsetLegend(h, fieldset, { class: "font-medium text-sm" }).children("Plan"),
                                RadioGroup(h, {
                                  props: { value: model.plan, name: "plan", items: plans.map(([value]) => ({ value })) },
                                  onEmit: { Picked: ({ value }) => Message.PickedPlan({ value }) },
                                  view: (radioGroup) =>
                                    field.root(RadioGroupRoot(h, radioGroup)).children(
                                      plans.map(([value, label]) =>
                                        FieldItem(h, field).children(
                                          FieldLabel(h, field, { for: null }).children(
                                            Radio(h, radioGroup, { element: field.member(h.button), value }),
                                            " ",
                                            label
                                          )
                                        )
                                      )
                                    )
                                })
                              )
                          })
                      }),
                      Field(h, {
                        key: "volume",
                        props: { filled: true },
                        view: (field) =>
                          FieldRoot(h, field, { class: "items-stretch gap-3" }).children(
                            FieldLabel(h, field).children("Volume"),
                            Slider(h, {
                              props: { value: model.volume },
                              name: "volume",
                              input: () => field.control(h.input),
                              onEmit: {
                                Moved: ({ value }) =>
                                  typeof value === "number" ? Message.MovedVolume({ value }) : undefined
                              }
                            })
                          )
                      }),
                      Field(h, {
                        key: "seats",
                        props: { filled: model.seats !== null },
                        view: (field) =>
                          FieldRoot(h, field).children(
                            NumberField(h, {
                              props: { value: model.seats, max: 100, min: 1, name: "seats" },
                              onEmit: {
                                Updated: ({ value }) => Message.UpdatedSeats({ value }),
                                Committed: () => undefined
                              },
                              view: (numberField) =>
                                NumberFieldRoot(h, numberField, { element: field.root(h.div) }).children(
                                  NumberFieldScrubArea(h, numberField, { element: field.root(h.span), label: "Seats" }),
                                  NumberFieldGroup(h, numberField, { element: field.root(h.div) }).children(
                                    NumberFieldDecrement(h, numberField, { element: field.root(h.button) }),
                                    NumberFieldInput(h, numberField, { element: field.control(h.input) }),
                                    NumberFieldIncrement(h, numberField, { element: field.root(h.button) })
                                  )
                                )
                            })
                          )
                      })
                    ]
                  }),
                  DialogFooter(h).children(
                    Button(h, { element: DialogClose(h, dialog), variant: "ghost" }).children("Cancel"),
                    Button(h, { type: "submit" }).children("Save")
                  )
                )
            })
          )
        )
    })
})

export const Settings = Html.component({
  name: "Settings",
  props: Schema.Struct({
    dialog: Schema.optional(Schema.Boolean),
    select: Schema.optional(Schema.Boolean),
    combobox: Schema.optional(Schema.Boolean),
    tooltip: Schema.optional(Schema.Boolean),
    dark: Schema.optional(Schema.Boolean)
  }),
  model: Schema.Null,
  message: UiSchema.TaggedEnum({ DismissedToast: {} })
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) => {
    const { dark, ...start } = h.props
    return h.div.attr("class", dark === true ? "dark bg-background text-foreground" : undefined).children(
      ToastProvider(h, {
        children: [AnchoredToastProvider(h, { children: [SettingsForm(h, { props: start })] })]
      })
    )
  }
})
