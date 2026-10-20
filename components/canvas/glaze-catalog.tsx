"use client"

import * as React from "react"
import type { ColumnDef } from "@tanstack/react-table"

import { Icon, ChevronLeft, ChevronRight, Copy, Retry, Wrap, Search, Settings } from "@/components/glaze/icon"
import { Alert, AlertAction, AlertClose, AlertDescription, AlertTitle } from "@/components/glaze/ui/alert"
import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentDrop,
  AttachmentDropDescription,
  AttachmentDropTitle,
  AttachmentGlyph,
  AttachmentMedia,
  AttachmentProgress,
  AttachmentTitle,
} from "@/components/glaze/ui/attachment"
import { Avatar, AvatarGroup } from "@/components/glaze/ui/avatar"
import { Badge } from "@/components/glaze/ui/badge"
import { BreadcrumbTrail } from "@/components/glaze/ui/breadcrumb"
import { BulkAction, BulkActionBar } from "@/components/glaze/ui/bulk-action-bar"
import { Button } from "@/components/glaze/ui/button"
import { ButtonGroup, ButtonGroupMenu, ButtonGroupText } from "@/components/glaze/ui/button-group"
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardMeta, CardTitle } from "@/components/glaze/ui/card"
import { Chart } from "@/components/glaze/ui/chart"
import { Checkbox } from "@/components/glaze/ui/checkbox"
import { Chip, ChipGroup } from "@/components/glaze/ui/chip"
import { CodeBlock } from "@/components/glaze/ui/code-block"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleGroup,
  CollapsibleTrigger,
} from "@/components/glaze/ui/collapsible"
import { ComboboxField } from "@/components/glaze/ui/combobox"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@/components/glaze/ui/command"
import { CopyButton } from "@/components/glaze/ui/copy-button"
import { DataGrid, selectColumn } from "@/components/glaze/ui/data-grid"
import { DataList, DataListItem, DataListLabel, DataListValue } from "@/components/glaze/ui/data-list"
import { DatePicker } from "@/components/glaze/ui/date-picker"
import {
  Dialog,
  DialogAction,
  DialogClose,
  DialogConfirmField,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/glaze/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/glaze/ui/dropdown-menu"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/glaze/ui/empty-state"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/glaze/ui/field"
import { FilterBar, FilterBarClear, FilterBarCount, FilterBarSearch, FilterBarSelect, FilterToggle } from "@/components/glaze/ui/filter-bar"
import { Input } from "@/components/glaze/ui/input"
import { Item, ItemContent, ItemDescription, ItemGroup, ItemMeta, ItemTitle } from "@/components/glaze/ui/item"
import { JsonView } from "@/components/glaze/ui/json-view"
import { Kbd } from "@/components/glaze/ui/kbd"
import { LogViewer } from "@/components/glaze/ui/log-viewer"
import { NumberInput } from "@/components/glaze/ui/number-input"
import { OtpInput } from "@/components/glaze/ui/otp-input"
import { PaginationInfo, PaginationNav } from "@/components/glaze/ui/pagination"
import { Panel } from "@/components/glaze/ui/panel"
import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverInfo, PopoverTitle, PopoverTrigger } from "@/components/glaze/ui/popover"
import { Progress, ProgressLabel, ProgressValue } from "@/components/glaze/ui/progress"
import { RadioGroup, RadioGroupOption } from "@/components/glaze/ui/radio-group"
import { RelativeTime } from "@/components/glaze/ui/relative-time"
import { SegmentedControl, SegmentedControlItem } from "@/components/glaze/ui/segmented-control"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/glaze/ui/select"
import { Sheet, SheetAction, SheetBody, SheetClose, SheetContent, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/glaze/ui/sheet"
import { Skeleton, SkeletonText } from "@/components/glaze/ui/skeleton"
import { Slider } from "@/components/glaze/ui/slider"
import { Status } from "@/components/glaze/ui/status"
import { Step, StepDescription, StepIndicator, StepSeparator, Steps, StepText, StepTitle, StepTrigger } from "@/components/glaze/ui/steps"
import { Switch } from "@/components/glaze/ui/switch"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/glaze/ui/table"
import { Tabs, TabsContent, TabsCount, TabsList, TabsTrigger } from "@/components/glaze/ui/tabs"
import { Textarea } from "@/components/glaze/ui/textarea"
import { Timeline } from "@/components/glaze/ui/timeline"
import { Toaster, toast } from "@/components/glaze/ui/toast"
import { Toolbar, ToolbarButton, ToolbarSeparator, ToolbarToggle } from "@/components/glaze/ui/toolbar"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/glaze/ui/tooltip"
import { Truncate } from "@/components/glaze/ui/truncate"

import type { SystemCatalog } from "./types"

type GlazeName =
  | "button" | "button-group" | "toolbar" | "copy-button"
  | "field" | "input" | "textarea" | "number-input" | "otp-input" | "date-picker" | "chip"
  | "checkbox" | "radio-group" | "switch" | "slider" | "segmented-control" | "select" | "combobox"
  | "kbd" | "card" | "panel" | "badge" | "avatar" | "item" | "data-list" | "truncate" | "relative-time"
  | "status" | "skeleton" | "progress" | "empty-state" | "alert" | "toast"
  | "dialog" | "sheet" | "popover" | "tooltip" | "dropdown-menu" | "command"
  | "tabs" | "breadcrumb" | "steps" | "pagination" | "collapsible"
  | "filter-bar" | "table" | "data-grid" | "bulk-action-bar" | "timeline"
  | "code-block" | "json-view" | "log-viewer" | "attachment" | "chart"

// Sample data only: nothing here reaches a service. Times are fixed so the previews never change on their own.
const NOW = new Date("2026-10-20T09:30:00Z")
const minutesAgo = (m: number) => new Date(NOW.getTime() - m * 60_000)

const agents = ["refund-agent", "billing-triage", "returns-helper", "shipping-status", "fraud-review"]
const models = [
  { value: "glaze-large", label: "Glaze Large" },
  { value: "glaze-small", label: "Glaze Small" },
  { value: "glaze-mini", label: "Glaze Mini" },
]

type Run = { id: string; agent: string; ms: number; status: "ok" | "warn" | "fail" | "running" }
const runs: Run[] = [
  { id: "run_8f2a91c0", agent: "refund-agent", ms: 134_000, status: "ok" },
  { id: "run_7b1e44d2", agent: "billing-triage", ms: 48_200, status: "fail" },
  { id: "run_6c9d03a7", agent: "returns-helper", ms: 92_500, status: "warn" },
  { id: "run_5a0f7e18", agent: "refund-agent", ms: 12_900, status: "running" },
  { id: "run_4d3b2c61", agent: "shipping-status", ms: 61_000, status: "ok" },
]

const runColumns: ColumnDef<Run, any>[] = [ // eslint-disable-line @typescript-eslint/no-explicit-any
  selectColumn<Run>(),
  { accessorKey: "id", header: "Run", meta: { mono: true } },
  { accessorKey: "agent", header: "Agent" },
  { accessorKey: "ms", header: "Duration", meta: { unit: "duration" } },
  {
    accessorKey: "status",
    header: "Status",
    meta: { severity: true },
    cell: ({ getValue }) => <Status status={getValue()} size="sm" />,
  },
]

const callsByDay = [
  { day: "Mon", calls: 1204, failed: 18 },
  { day: "Tue", calls: 1380, failed: 22 },
  { day: "Wed", calls: 1122, failed: 9 },
  { day: "Thu", calls: 1544, failed: 31 },
  { day: "Fri", calls: 1610, failed: 14 },
  { day: "Sat", calls: 820, failed: 6 },
  { day: "Sun", calls: 760, failed: 4 },
]
const callsConfig = { day: { label: "Day" }, calls: { label: "Calls" }, failed: { label: "Failed", status: "fail" as const } }

const logLines = [
  { id: 1, time: NOW.getTime() - 9000, level: "info" as const, source: "plan", message: "Planning a refund for order 48213" },
  { id: 2, time: NOW.getTime() - 7000, level: "debug" as const, source: "orders.search", message: "Found 1 order for maya.chen@example.com" },
  { id: 3, time: NOW.getTime() - 5000, level: "warn" as const, source: "policy", message: "Order is 31 days old, past the 30 day window" },
  { id: 4, time: NOW.getTime() - 3000, level: "info" as const, source: "approval", message: "Asked a person to approve the exception" },
  { id: 5, time: NOW.getTime() - 1000, level: "fail" as const, source: "payments", message: "Refund failed: card issuer declined the reversal" },
]

const toolOutput = {
  refund_id: "rf_2Q8x91",
  order: { id: 48213, total: 129.0, currency: "USD", items: [{ sku: "TEE-BLK-M", qty: 2 }] },
  approved_by: "tomas.reyes",
  issued_at: "2026-10-20T09:28:41Z",
}

const codeSample = `import { defineAgent } from "@acme/agents"

export default defineAgent({
  name: "refund-agent",
  model: "glaze-large",
  tools: ["orders.search", "payments.refund"],
  maxSteps: 12,
})`

function DialogDemo({ role, confirmText, label }: { role?: "dialog" | "alertdialog"; confirmText?: string; label: string }) {
  const [open, setOpen] = React.useState(false)
  return (
    <Dialog open={open} onOpenChange={setOpen} role={role} confirmText={confirmText}>
      <DialogTrigger render={<Button variant="secondary" />}>Open dialog</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{label}</DialogTitle>
          <DialogDescription>The support agent answers with v14 from its next conversation.</DialogDescription>
        </DialogHeader>
        {confirmText && <DialogConfirmField />}
        <DialogFooter>
          <DialogClose>Cancel</DialogClose>
          <DialogAction variant={confirmText ? "destructive" : "primary"} onAction={() => undefined}>
            {confirmText ? "Delete agent" : "Publish"}
          </DialogAction>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function DialogSizeDemo({ size }: { size: "sm" | "default" | "lg" }) {
  const [open, setOpen] = React.useState(false)
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="secondary" />}>Open dialog</DialogTrigger>
      <DialogContent size={size}>
        <DialogHeader>
          <DialogTitle>Publish refund-prompt v14</DialogTitle>
          <DialogDescription>The support agent answers with v14 from its next conversation.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose>Cancel</DialogClose>
          <DialogAction onAction={() => undefined}>Publish</DialogAction>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function SheetDemo({ side }: { side: "end" | "start" | "bottom" | "top" }) {
  const [open, setOpen] = React.useState(false)
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={<Button variant="secondary" />}>Open sheet</SheetTrigger>
      <SheetContent side={side}>
        <SheetHeader>
          <SheetTitle>run_8f2a91c0</SheetTitle>
        </SheetHeader>
        <SheetBody>
          <DataList>
            <DataListItem><DataListLabel>Agent</DataListLabel><DataListValue>refund-agent</DataListValue></DataListItem>
            <DataListItem><DataListLabel>Duration</DataListLabel><DataListValue>2m 14s</DataListValue></DataListItem>
          </DataList>
        </SheetBody>
        <SheetFooter>
          <SheetClose>Close</SheetClose>
          <SheetAction onAction={() => undefined}>Rerun</SheetAction>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

function CommandItems() {
  return (
    <CommandList>
      <CommandEmpty />
      <CommandGroup heading="Actions">
        <CommandItem>Run eval<CommandShortcut keys={["mod", "E"]} /></CommandItem>
        <CommandItem>Publish prompt</CommandItem>
        <CommandItem disabled>Roll back release</CommandItem>
      </CommandGroup>
      <CommandGroup heading="Agents">
        {agents.slice(0, 3).map((a) => <CommandItem key={a}>{a}</CommandItem>)}
      </CommandGroup>
    </CommandList>
  )
}

function CommandDialogDemo() {
  const [open, setOpen] = React.useState(false)
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>Open command palette</Button>
      <CommandDialog open={open} onOpenChange={setOpen} title="Search commands and agents">
        <Command>
          <CommandInput placeholder="Search commands and agents" />
          <CommandItems />
        </Command>
      </CommandDialog>
    </>
  )
}

function FilterBarDemo() {
  const [query, setQuery] = React.useState("")
  const [status, setStatus] = React.useState<string[]>([])
  const [mine, setMine] = React.useState(false)
  const anySet = query !== "" || status.length > 0 || mine
  return (
    <FilterBar aria-label="Filter runs">
      <FilterBarSearch value={query} onValueChange={setQuery} placeholder="Search runs" shortcut={null} />
      <FilterBarSelect
        label="Status"
        multiple
        options={[
          { value: "ok", label: "Passed", count: 2 },
          { value: "warn", label: "Warning", count: 1 },
          { value: "fail", label: "Failed", count: 1 },
        ]}
        value={status}
        onValueChange={(v) => setStatus(v as string[])}
      />
      <FilterToggle pressed={mine} onPressedChange={setMine}>Mine</FilterToggle>
      <FilterBarCount shown={runs.length} total={runs.length} noun="runs" />
      {anySet && <FilterBarClear onClick={() => { setQuery(""); setStatus([]); setMine(false) }} />}
    </FilterBar>
  )
}

function BulkBarDemo({ count, lead }: { count: number; lead: "none" | "primary" | "destructive" }) {
  return (
    <BulkActionBar count={count} noun={["run", "runs"]} onClear={() => undefined}>
      <BulkAction>Export</BulkAction>
      {lead === "primary" && <BulkAction variant="primary">Retry</BulkAction>}
      {lead === "destructive" && <BulkAction variant="destructive">Delete</BulkAction>}
    </BulkActionBar>
  )
}

function StepsDemo({ value, orientation, size }: { value: number; orientation?: "horizontal" | "vertical"; size?: "sm" | "default" }) {
  const steps = [
    { title: "Build", description: "1m 12s" },
    { title: "Evaluate", description: "196 of 200" },
    { title: "Release", description: "10% of traffic" },
  ]
  return (
    <Steps value={value} orientation={orientation} size={size} aria-label="Deploy">
      {steps.map((s, i) => (
        <Step key={s.title} step={i + 1}>
          <StepTrigger>
            <StepIndicator />
            <StepText><StepTitle>{s.title}</StepTitle><StepDescription>{s.description}</StepDescription></StepText>
          </StepTrigger>
          {i < steps.length - 1 && <StepSeparator />}
        </Step>
      ))}
    </Steps>
  )
}

const btn = (label: string, node: React.ReactNode) => ({ label, node })

export const glazeCatalog: SystemCatalog<GlazeName> = {
  Providers: ({ children }) => (
    <TooltipProvider>
      {children}
      <Toaster />
    </TooltipProvider>
  ),
  groups: {
    button: [
      {
        title: "Button variants",
        examples: (["primary", "destructive", "confirm", "secondary", "ghost"] as const).map((v) =>
          btn(v, <Button variant={v}>Continue</Button>),
        ),
      },
      {
        title: "Button sizes",
        examples: [
          btn("sm", <Button size="sm">Continue</Button>),
          btn("default", <Button>Continue</Button>),
          btn("lg", <Button size="lg">Continue</Button>),
          btn("icon-sm", <Button size="icon-sm" aria-label="Settings"><Icon icon={Settings} /></Button>),
          btn("icon", <Button size="icon" aria-label="Settings"><Icon icon={Settings} /></Button>),
          btn("icon-lg", <Button size="icon-lg" aria-label="Settings"><Icon icon={Settings} /></Button>),
        ],
      },
      {
        title: "Button states",
        examples: [
          btn("rest", <Button>Continue</Button>),
          btn("disabled", <Button disabled>Continue</Button>),
          btn("pending", <Button pending pendingLabel="Continuing">Continue</Button>),
        ],
      },
    ],
    "button-group": [
      {
        title: "Button group",
        columns: 2,
        examples: [
          btn("horizontal", (
            <ButtonGroup aria-label="Transcripts">
              <Button variant="secondary" size="icon" aria-label="Previous transcript"><Icon icon={ChevronLeft} /></Button>
              <ButtonGroupText>2 of 14</ButtonGroupText>
              <Button variant="secondary" size="icon" aria-label="Next transcript"><Icon icon={ChevronRight} /></Button>
            </ButtonGroup>
          )),
          btn("vertical", (
            <ButtonGroup aria-label="Order" orientation="vertical">
              <Button variant="secondary">Move up</Button>
              <Button variant="secondary">Move down</Button>
            </ButtonGroup>
          )),
          btn("split menu", (
            <ButtonGroup aria-label="Publish">
              <Button variant="secondary">Publish</Button>
              <ButtonGroupMenu label="More publish options">
                <DropdownMenuItem>Publish to 10%</DropdownMenuItem>
                <DropdownMenuItem>Schedule</DropdownMenuItem>
              </ButtonGroupMenu>
            </ButtonGroup>
          )),
        ],
      },
    ],
    toolbar: [
      {
        title: "Toolbar sizes",
        columns: 2,
        examples: (["default", "sm"] as const).map((size) =>
          btn(size, (
            <Toolbar aria-label="Answer" size={size}>
              <ToolbarButton iconOnly aria-label="Copy answer"><Icon icon={Copy} /></ToolbarButton>
              <ToolbarButton iconOnly aria-label="Retry"><Icon icon={Retry} /></ToolbarButton>
              <ToolbarSeparator />
              <ToolbarToggle iconOnly aria-label="Wrap lines"><Icon icon={Wrap} /></ToolbarToggle>
              <ToolbarButton>Share</ToolbarButton>
            </Toolbar>
          )),
        ),
      },
    ],
    "copy-button": [
      {
        title: "Copy button",
        examples: [
          btn("ghost", <CopyButton value="run_8f2a91c0" label="run ID" />),
          btn("secondary", <CopyButton value="run_8f2a91c0" label="run ID" variant="secondary" />),
          btn("with label", <CopyButton value="run_8f2a91c0" label="run ID" showLabel />),
          btn("copied", <CopyButton value="run_8f2a91c0" label="run ID" showLabel forceState="copied" />),
          btn("failed", <CopyButton value="run_8f2a91c0" label="run ID" showLabel forceState="failed" />),
          btn("disabled", <CopyButton value="run_8f2a91c0" label="run ID" showLabel disabled />),
        ],
      },
    ],
    field: [
      {
        title: "Field orientation",
        columns: 2,
        examples: [
          btn("vertical", (
            <Field>
              <FieldLabel>Agent name</FieldLabel>
              <Input defaultValue="refund-triage" />
              <FieldDescription>Lowercase letters, digits and dashes.</FieldDescription>
            </Field>
          )),
          btn("horizontal", (
            <Field orientation="horizontal">
              <FieldLabel>Live web search</FieldLabel>
              <Switch defaultChecked />
            </Field>
          )),
        ],
      },
      {
        title: "Field states",
        examples: [
          btn("required", (
            <Field>
              <FieldLabel required>Agent name</FieldLabel>
              <Input defaultValue="refund-triage" />
            </Field>
          )),
          btn("invalid", (
            <Field invalid>
              <FieldLabel>Agent name</FieldLabel>
              <Input defaultValue="Refund Triage" />
              <FieldError match>Use lowercase letters, digits and dashes.</FieldError>
            </Field>
          )),
          btn("disabled", (
            <Field disabled>
              <FieldLabel>Agent name</FieldLabel>
              <Input defaultValue="refund-triage" disabled />
            </Field>
          )),
        ],
      },
    ],
    input: [
      {
        title: "Input modes",
        columns: 2,
        examples: [
          btn("text", <Input aria-label="Agent name" placeholder="refund-triage" />),
          btn("password", <Input mode="password" aria-label="API key" defaultValue="sk_live_51Hx" />),
          btn("search", <Input mode="search" aria-label="Search runs" placeholder="Search runs" shortcut={undefined} shortcutOwner={false} />),
          btn("copy", <Input mode="copy" aria-label="Webhook URL" value="https://hooks.example.com/agents/refund" noun="URL" />),
        ],
      },
      {
        title: "Input sizes",
        examples: (["sm", "default", "lg"] as const).map((size) =>
          btn(size, <Input size={size} aria-label="Agent name" defaultValue="refund-triage" />),
        ),
      },
      {
        title: "Input states",
        examples: [
          btn("rest", <Input aria-label="Agent name" defaultValue="refund-triage" />),
          btn("invalid", <Input aria-label="Agent name" defaultValue="refund-triage" aria-invalid />),
          btn("disabled", <Input aria-label="Agent name" defaultValue="refund-triage" disabled />),
          btn("read-only", <Input aria-label="Agent name" defaultValue="refund-triage" readOnly />),
          btn("mono", <Input aria-label="Run ID" defaultValue="run_8f2a91c0" mono />),
        ],
      },
    ],
    textarea: [
      {
        title: "Textarea",
        columns: 2,
        examples: [
          btn("rows", <Textarea aria-label="System prompt" rows={3} defaultValue="You answer refund questions for Acme." />),
          btn("auto grow with limit", <Textarea aria-label="System prompt" autoGrow limit={120} defaultValue="You answer refund questions for Acme. Be brief and cite the policy section you used." />),
          btn("invalid", <Textarea aria-label="System prompt" rows={3} aria-invalid defaultValue="" />),
          btn("disabled", <Textarea aria-label="System prompt" rows={3} disabled defaultValue="You answer refund questions for Acme." />),
        ],
      },
    ],
    "number-input": [
      {
        title: "Number input sizes",
        examples: (["sm", "default", "lg"] as const).map((size) =>
          btn(size, <NumberInput aria-label="Timeout" size={size} defaultValue={30} min={1} max={300} unit="s" />),
        ),
      },
      {
        title: "Number input states",
        examples: [
          btn("no unit", <NumberInput aria-label="Max steps" defaultValue={12} min={1} max={50} />),
          btn("at a bound", <NumberInput aria-label="Timeout" defaultValue={300} min={1} max={300} unit="s" />),
          btn("disabled", <NumberInput aria-label="Timeout" defaultValue={30} unit="s" disabled />),
        ],
      },
    ],
    "otp-input": [
      {
        title: "OTP input",
        columns: 2,
        examples: [
          btn("6 slots", <OtpInput aria-label="Code from your authenticator" length={6} />),
          btn("4 slots", <OtpInput aria-label="Code from your authenticator" length={4} />),
          btn("sm", <OtpInput aria-label="Code from your authenticator" length={6} size="sm" />),
          btn("invalid", <OtpInput aria-label="Code from your authenticator" length={6} defaultValue="482913" aria-invalid />),
        ],
      },
    ],
    "date-picker": [
      {
        title: "Date picker granularity",
        columns: 2,
        examples: [
          btn("date", <DatePicker aria-label="Snooze until" defaultValue={NOW} clearable />),
          btn("range", <DatePicker aria-label="Report range" mode="range" defaultValue={{ from: minutesAgo(60 * 24 * 7), to: NOW }} />),
          btn("datetime", <DatePicker aria-label="Run at" granularity="datetime" defaultValue={NOW} />),
          btn("time", <DatePicker aria-label="Quiet hours start" granularity="time" defaultValue="22:00" />),
        ],
      },
      {
        title: "Date picker sizes",
        examples: (["sm", "default", "lg"] as const).map((size) =>
          btn(size, <DatePicker aria-label="Snooze until" size={size} defaultValue={NOW} />),
        ),
      },
    ],
    chip: [
      {
        title: "Chip kinds",
        columns: 2,
        examples: [
          btn("filter", (
            <ChipGroup aria-label="Status filters">
              <Chip defaultPressed count={12}>Passed</Chip>
              <Chip count={3}>Failed</Chip>
            </ChipGroup>
          )),
          btn("value", (
            <ChipGroup aria-label="Stop sequences">
              <Chip onRemove={() => undefined}>END</Chip>
              <Chip onRemove={() => undefined}>Human:</Chip>
            </ChipGroup>
          )),
        ],
      },
      {
        title: "Filter chip states",
        examples: [
          btn("rest", <Chip>Passed</Chip>),
          btn("on", <Chip defaultPressed>Passed</Chip>),
          btn("disabled", <Chip disabled>Passed</Chip>),
        ],
      },
      {
        title: "Value chip states",
        examples: [
          btn("rest", <Chip onRemove={() => undefined}>maya@example.com</Chip>),
          btn("invalid", <Chip onRemove={() => undefined} invalid>maya@example</Chip>),
          btn("disabled", <Chip onRemove={() => undefined} disabled>maya@example.com</Chip>),
        ],
      },
    ],
    checkbox: [
      {
        title: "Checkbox states",
        examples: [
          btn("unticked", <label className="flex items-center gap-3 type-label"><Checkbox />Redact emails</label>),
          btn("ticked", <label className="flex items-center gap-3 type-label"><Checkbox defaultChecked />Redact emails</label>),
          btn("mixed", <label className="flex items-center gap-3 type-label"><Checkbox indeterminate />Redact emails</label>),
          btn("invalid", <label className="flex items-center gap-3 type-label"><Checkbox aria-invalid />Redact emails</label>),
          btn("disabled", <label className="flex items-center gap-3 type-label"><Checkbox disabled />Redact emails</label>),
          btn("disabled ticked", <label className="flex items-center gap-3 type-label"><Checkbox disabled defaultChecked />Redact emails</label>),
        ],
      },
    ],
    "radio-group": [
      {
        title: "Radio group states",
        examples: [
          btn("rest", (
            <RadioGroup defaultValue="balanced" aria-label="Reply speed">
              <RadioGroupOption value="fast" label="Fast" description="About 2 seconds a reply." />
              <RadioGroupOption value="balanced" label="Balanced" description="About 6 seconds." />
            </RadioGroup>
          )),
          btn("invalid", (
            <RadioGroup aria-label="Reply speed" aria-invalid>
              <RadioGroupOption value="fast" label="Fast" description="About 2 seconds a reply." />
              <RadioGroupOption value="balanced" label="Balanced" description="About 6 seconds." />
            </RadioGroup>
          )),
          btn("disabled", (
            <RadioGroup defaultValue="balanced" aria-label="Reply speed" disabled>
              <RadioGroupOption value="fast" label="Fast" description="About 2 seconds a reply." />
              <RadioGroupOption value="balanced" label="Balanced" description="About 6 seconds." />
            </RadioGroup>
          )),
        ],
      },
    ],
    switch: [
      {
        title: "Switch sizes",
        columns: 2,
        examples: (["default", "sm"] as const).map((size) => btn(size, <Switch aria-label="Live web search" size={size} defaultChecked />)),
      },
      {
        title: "Switch states",
        examples: [
          btn("off", <Switch aria-label="Live web search" />),
          btn("on", <Switch aria-label="Live web search" defaultChecked />),
          btn("pending", <Switch aria-label="Live web search" defaultChecked pending />),
          btn("invalid", <Switch aria-label="Live web search" aria-invalid />),
          btn("disabled", <Switch aria-label="Live web search" disabled />),
        ],
      },
    ],
    slider: [
      {
        title: "Slider",
        columns: 2,
        examples: [
          btn("one thumb", <Slider aria-label="Temperature" defaultValue={0.7} min={0} max={2} step={0.1} showValue />),
          btn("range", <Slider thumbLabels={["Minimum tokens", "Maximum tokens"]} defaultValue={[256, 1024]} min={0} max={2048} step={64} showValue />),
          btn("disabled", <Slider aria-label="Temperature" defaultValue={0.7} min={0} max={2} step={0.1} showValue disabled />),
        ],
      },
    ],
    "segmented-control": [
      {
        title: "Segmented control sizes",
        examples: (["sm", "default", "lg"] as const).map((size) =>
          btn(size, (
            <SegmentedControl size={size} defaultValue="all" aria-label="Log level">
              <SegmentedControlItem value="all">All</SegmentedControlItem>
              <SegmentedControlItem value="error">Errors</SegmentedControlItem>
            </SegmentedControl>
          )),
        ),
      },
      {
        title: "Segmented control options",
        columns: 2,
        examples: [
          btn("with counts", (
            <SegmentedControl defaultValue="all" aria-label="Runs">
              <SegmentedControlItem value="all" count={42}>All</SegmentedControlItem>
              <SegmentedControlItem value="failed" count={3}>Failed</SegmentedControlItem>
            </SegmentedControl>
          )),
          btn("multiple", (
            <SegmentedControl multiple defaultValue={["info", "warn"]} aria-label="Levels">
              <SegmentedControlItem value="info">Info</SegmentedControlItem>
              <SegmentedControlItem value="warn">Warn</SegmentedControlItem>
              <SegmentedControlItem value="fail">Fail</SegmentedControlItem>
            </SegmentedControl>
          )),
          btn("disabled item", (
            <SegmentedControl defaultValue="all" aria-label="Log level">
              <SegmentedControlItem value="all">All</SegmentedControlItem>
              <SegmentedControlItem value="error" disabled>Errors</SegmentedControlItem>
            </SegmentedControl>
          )),
        ],
      },
    ],
    select: [
      {
        title: "Select sizes",
        examples: (["sm", "default", "lg"] as const).map((size) =>
          btn(size, (
            <Select items={models} defaultValue="glaze-large">
              <SelectTrigger size={size} aria-label="Model"><SelectValue placeholder="Pick a model" /></SelectTrigger>
              <SelectContent>{models.map((m) => <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>)}</SelectContent>
            </Select>
          )),
        ),
      },
      {
        title: "Select states",
        examples: [
          btn("placeholder", (
            <Select items={models}>
              <SelectTrigger aria-label="Model"><SelectValue placeholder="Pick a model" /></SelectTrigger>
              <SelectContent>{models.map((m) => <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>)}</SelectContent>
            </Select>
          )),
          btn("invalid", (
            <Select items={models}>
              <SelectTrigger aria-label="Model" aria-invalid><SelectValue placeholder="Pick a model" /></SelectTrigger>
              <SelectContent>{models.map((m) => <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>)}</SelectContent>
            </Select>
          )),
          btn("native", <Select native items={models} defaultValue="glaze-large" aria-label="Model" />),
        ],
      },
    ],
    combobox: [
      {
        title: "Combobox",
        columns: 2,
        examples: [
          btn("single", <ComboboxField aria-label="Agent" items={agents} placeholder="Search agents" showClear emptyText="No agents match." />),
          btn("multiple", <ComboboxField aria-label="Agents" items={agents} multiple defaultValue={["refund-agent"]} placeholder="Add agents" />),
          btn("creatable email", <ComboboxField aria-label="Invite" items={[]} multiple creatable preset="email" placeholder="Add emails" />),
          btn("disabled", <ComboboxField aria-label="Agent" items={agents} placeholder="Search agents" disabled />),
        ],
      },
    ],
    kbd: [
      {
        title: "Kbd",
        examples: [btn("single", <Kbd keys="esc" />), btn("combination", <Kbd keys="mod+k" />), btn("shift enter", <Kbd keys="shift+enter" />)],
      },
    ],
    card: [
      {
        title: "Card footers",
        columns: 2,
        examples: [
          btn("meta and actions", (
            <Card>
              <CardHeader><CardTitle>Promote prompt v14</CardTitle><CardDescription>It passed 196 of 200 tickets.</CardDescription></CardHeader>
              <CardFooter>
                <CardMeta>Eval finished 2m ago</CardMeta>
                <Button size="sm" variant="secondary">Not now</Button><Button size="sm">Promote</Button>
              </CardFooter>
            </Card>
          )),
          btn("no footer, header action", (
            <Card>
              <CardHeader>
                <CardTitle>This week</CardTitle>
                <CardDescription>1,204 conversations, 9 escalated.</CardDescription>
                <CardAction><Button size="sm" variant="ghost">Export</Button></CardAction>
              </CardHeader>
            </Card>
          )),
          btn("flush content", (
            <Card>
              <CardHeader><CardTitle>Recent runs</CardTitle></CardHeader>
              <CardContent flush>
                {runs.slice(0, 3).map((r) => (
                  <div key={r.id} className="rule-row flex items-center justify-between px-3">
                    <span className="mono">{r.id}</span><Status status={r.status} size="sm" />
                  </div>
                ))}
              </CardContent>
            </Card>
          )),
        ],
      },
    ],
    panel: [
      {
        title: "Panel padding",
        columns: 2,
        examples: [
          btn("default", <Panel>Keys rotate every 90 days.</Panel>),
          btn("none", (
            <Panel padding="none">
              {["Production", "Staging"].map((k) => <div key={k} className="rule-row px-3">{k}</div>)}
            </Panel>
          )),
        ],
      },
    ],
    badge: [
      {
        title: "Badge variants",
        examples: (["neutral", "outline", "ok", "warn", "fail"] as const).map((v) => btn(v, <Badge variant={v}>Label</Badge>)),
      },
      {
        title: "Badge sizes",
        examples: [btn("default", <Badge>Label</Badge>), btn("sm", <Badge size="sm">Label</Badge>), btn("count", <Badge count={1204} />)],
      },
    ],
    avatar: [
      {
        title: "Avatar types",
        examples: [
          btn("person", <Avatar name="Maya Chen" />),
          btn("agent", <Avatar type="agent" name="Refund agent" />),
          btn("source", <Avatar type="source" name="Help center" />),
        ],
      },
      {
        title: "Avatar sizes",
        columns: 4,
        examples: (["xs", "sm", "default", "lg"] as const).map((size) => btn(size, <Avatar name="Maya Chen" size={size} />)),
      },
      {
        title: "Avatar group",
        examples: [
          btn("group", (
            <AvatarGroup label="Reviewers" max={4}>
              {["Maya Chen", "Tomás Reyes", "Priya Nair", "Sam Okafor", "Lena Park"].map((n) => <Avatar key={n} name={n} />)}
            </AvatarGroup>
          )),
        ],
      },
    ],
    item: [
      {
        title: "Item sizes and states",
        columns: 2,
        examples: [
          btn("default", (
            <ItemGroup aria-label="Agents">
              <Item><ItemContent><ItemTitle>Refund agent</ItemTitle><ItemDescription>Answers refund tickets</ItemDescription></ItemContent><ItemMeta>Edited 2h ago</ItemMeta></Item>
              <Item selected><ItemContent><ItemTitle>Billing triage</ItemTitle></ItemContent><ItemMeta>Selected</ItemMeta></Item>
              <Item disabled><ItemContent><ItemTitle>Returns helper</ItemTitle></ItemContent><ItemMeta>Disabled</ItemMeta></Item>
            </ItemGroup>
          )),
          btn("sm", (
            <ItemGroup aria-label="Agents">
              {agents.slice(0, 3).map((a) => <Item key={a} size="sm"><ItemContent><ItemTitle>{a}</ItemTitle></ItemContent></Item>)}
            </ItemGroup>
          )),
        ],
      },
    ],
    "data-list": [
      {
        title: "Data list",
        columns: 2,
        examples: (["plain", "panel"] as const).map((variant) =>
          btn(variant, (
            <DataList variant={variant}>
              <DataListItem><DataListLabel>Run</DataListLabel><DataListValue mono>run_8f2a91c0</DataListValue></DataListItem>
              <DataListItem><DataListLabel>Duration</DataListLabel><DataListValue>2m 14s</DataListValue></DataListItem>
              <DataListItem><DataListLabel>Model</DataListLabel><DataListValue>Glaze Large</DataListValue></DataListItem>
            </DataList>
          )),
        ),
      },
    ],
    truncate: [
      {
        title: "Truncate",
        columns: 2,
        examples: [
          btn("end", <div className="w-40"><Truncate>Refund requests from the spring sale</Truncate></div>),
          btn("middle", <div className="w-40"><Truncate position="middle" className="type-code-sm">trace_01JAX8F2A91C0D4E5B6A7</Truncate></div>),
        ],
      },
    ],
    "relative-time": [
      {
        title: "Relative time",
        examples: [
          btn("minutes", <RelativeTime date={minutesAgo(3)} now={NOW} />),
          btn("hours, long", <RelativeTime date={minutesAgo(180)} now={NOW} format="long" />),
          btn("days", <RelativeTime date={minutesAgo(60 * 50)} now={NOW} />),
        ],
      },
    ],
    status: [
      {
        title: "Status values",
        columns: 4,
        examples: (["idle", "queued", "running", "ok", "warn", "fail", "waiting"] as const).map((s) => btn(s, <Status status={s} />)),
      },
      {
        title: "Status sizes",
        columns: 2,
        examples: [btn("default", <Status status="ok" />), btn("sm", <Status status="ok" size="sm" />)],
      },
    ],
    skeleton: [
      {
        title: "Skeleton",
        columns: 2,
        examples: [
          btn("shapes", <div className="flex items-center gap-3"><Skeleton className="size-8 rounded-pill" /><Skeleton className="h-(--control) w-32" /></div>),
          btn("text lines", <SkeletonText type="body" lines={3} />),
        ],
      },
    ],
    progress: [
      {
        title: "Progress modes",
        columns: 2,
        examples: [
          btn("progress", (
            <Progress value={128} max={200}>
              <ProgressLabel>Refund eval</ProgressLabel>
              <ProgressValue>{(_, v) => `${v} of 200 tickets`}</ProgressValue>
            </Progress>
          )),
          btn("meter near limit", (
            <Progress mode="meter" value={86}>
              <ProgressLabel>Monthly usage</ProgressLabel>
              <ProgressValue />
            </Progress>
          )),
          btn("meter at limit", (
            <Progress mode="meter" value={100}>
              <ProgressLabel>Monthly usage</ProgressLabel>
              <ProgressValue />
            </Progress>
          )),
          btn("indeterminate", (
            <Progress value={null}>
              <ProgressLabel>Indexing documents</ProgressLabel>
            </Progress>
          )),
        ],
      },
      {
        title: "Progress sizes",
        examples: (["sm", "default", "lg"] as const).map((size) =>
          btn(size, <Progress size={size} value={64}><ProgressLabel>Refund eval</ProgressLabel><ProgressValue /></Progress>),
        ),
      },
    ],
    "empty-state": [
      {
        title: "Empty state reasons",
        columns: 2,
        examples: (["empty", "no-results", "no-access", "error"] as const).map((reason) =>
          btn(reason, (
            <Empty reason={reason}>
              <EmptyHeader>
                <EmptyTitle>{{ empty: "No agents yet", "no-results": "No runs match", "no-access": "You cannot see these runs", error: "Runs did not load" }[reason]}</EmptyTitle>
                <EmptyDescription>{{ empty: "An agent answers tickets.", "no-results": "Try another status.", "no-access": "Ask an admin for access.", error: "The server did not answer." }[reason]}</EmptyDescription>
              </EmptyHeader>
              <EmptyContent><Button size="sm" variant="secondary">{reason === "error" ? "Try again" : "Create agent"}</Button></EmptyContent>
            </Empty>
          )),
        ),
      },
      {
        title: "Empty state sizes",
        columns: 2,
        examples: (["default", "sm"] as const).map((size) =>
          btn(size, <Empty size={size}><EmptyHeader><EmptyTitle>No agents yet</EmptyTitle><EmptyDescription>An agent answers tickets.</EmptyDescription></EmptyHeader></Empty>),
        ),
      },
    ],
    alert: [
      {
        title: "Alert statuses",
        columns: 2,
        examples: (["neutral", "ok", "warn", "fail"] as const).map((status) =>
          btn(status, (
            <Alert status={status} announce={false}>
              <AlertTitle>Production key expires tomorrow</AlertTitle>
              <AlertDescription>Rotate it before 09:00 UTC.</AlertDescription>
              <AlertAction><Button size="sm" variant="secondary">Rotate key</Button></AlertAction>
            </Alert>
          )),
        ),
      },
      {
        title: "Alert dismissible",
        columns: 1,
        examples: [
          btn("with close", (
            <Alert status="neutral" announce={false}>
              <AlertTitle>New eval reports are on</AlertTitle>
              <AlertClose />
            </Alert>
          )),
        ],
      },
    ],
    toast: [
      {
        title: "Toast kinds",
        examples: [
          btn("default", <Button variant="secondary" onClick={() => toast("Copied run ID")}>Show toast</Button>),
          btn("success with action", (
            <Button variant="secondary" onClick={() => toast.success("Published refund-prompt v14", { description: "Live from the next conversation.", action: { label: "View", onClick: () => undefined } })}>
              Show toast
            </Button>
          )),
          btn("warn", <Button variant="secondary" onClick={() => toast.warn("Usage is near the monthly limit")}>Show toast</Button>),
          btn("fail", <Button variant="secondary" onClick={() => toast.fail("Refund failed", { description: "The card issuer declined it." })}>Show toast</Button>),
          btn("loading", <Button variant="secondary" onClick={() => toast.loading("Running eval")}>Show toast</Button>),
        ],
      },
    ],
    dialog: [
      {
        title: "Dialog roles",
        examples: [
          btn("dialog", <DialogDemo label="Publish refund-prompt v14" />),
          btn("alertdialog", <DialogDemo role="alertdialog" label="Publish refund-prompt v14" />),
          btn("typed confirm", <DialogDemo role="alertdialog" confirmText="refund-agent" label="Delete refund-agent" />),
        ],
      },
      {
        title: "Dialog sizes",
        examples: (["sm", "default", "lg"] as const).map((size) => btn(size, <DialogSizeDemo size={size} />)),
      },
    ],
    sheet: [
      {
        title: "Sheet sides",
        columns: 4,
        examples: (["end", "start", "bottom", "top"] as const).map((side) => btn(side, <SheetDemo side={side} />)),
      },
    ],
    popover: [
      {
        title: "Popover opening",
        examples: [
          btn("press", (
            <Popover>
              <PopoverTrigger render={<Button variant="secondary" />}>Share</PopoverTrigger>
              <PopoverContent>
                <PopoverHeader><PopoverTitle>Share run_8f2a91</PopoverTitle><PopoverDescription>Anyone in the workspace can open it.</PopoverDescription></PopoverHeader>
              </PopoverContent>
            </Popover>
          )),
          btn("open on hover", (
            <Popover>
              <PopoverTrigger openOnHover render={<Button variant="secondary" />}>Share</PopoverTrigger>
              <PopoverContent>
                <PopoverHeader><PopoverTitle>Share run_8f2a91</PopoverTitle><PopoverDescription>Anyone in the workspace can open it.</PopoverDescription></PopoverHeader>
              </PopoverContent>
            </Popover>
          )),
          btn("info", <span className="flex items-center gap-1 type-label">Temperature<PopoverInfo title="Temperature">Higher values give more varied answers.</PopoverInfo></span>),
        ],
      },
    ],
    tooltip: [
      {
        title: "Tooltip sides",
        columns: 4,
        examples: (["top", "bottom", "left", "right"] as const).map((side) =>
          btn(side, (
            <Tooltip>
              <TooltipTrigger render={<Button variant="ghost" size="icon-sm" />}><Icon icon={Copy} /></TooltipTrigger>
              <TooltipContent side={side}>Copy run ID</TooltipContent>
            </Tooltip>
          )),
        ),
      },
      {
        title: "Tooltip shortcut",
        columns: 2,
        examples: [
          btn("none", (
            <Tooltip>
              <TooltipTrigger render={<Button variant="ghost" size="icon-sm" />}><Icon icon={Search} /></TooltipTrigger>
              <TooltipContent>Search</TooltipContent>
            </Tooltip>
          )),
          btn("keys", (
            <Tooltip>
              <TooltipTrigger render={<Button variant="ghost" size="icon-sm" />}><Icon icon={Search} /></TooltipTrigger>
              <TooltipContent shortcut={["⌘", "K"]}>Search</TooltipContent>
            </Tooltip>
          )),
        ],
      },
    ],
    "dropdown-menu": [
      {
        title: "Dropdown menu",
        examples: [
          btn("default", (
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="secondary" />}>Actions</DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem>Retry run<DropdownMenuShortcut keys={["⌘", "R"]} /></DropdownMenuItem>
                <DropdownMenuItem>Copy run ID</DropdownMenuItem>
                <DropdownMenuItem disabled>Share</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive">Delete run</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )),
          btn("sm with checkboxes", (
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="secondary" />}>Actions</DropdownMenuTrigger>
              <DropdownMenuContent size="sm">
                <DropdownMenuCheckboxItem defaultChecked>Show timestamps</DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem>Wrap lines</DropdownMenuCheckboxItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )),
          btn("context menu", (
            <DropdownMenu trigger="contextmenu">
              <DropdownMenuTrigger render={<div className="rounded-tag border border-dashed border-line px-3 py-4 type-body-sm text-text-2" />}>
                Right click here
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem>Retry run</DropdownMenuItem>
                <DropdownMenuItem variant="destructive">Delete run</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )),
        ],
      },
    ],
    command: [
      {
        title: "Command placement",
        columns: 2,
        examples: [
          btn("inline", (
            <Command className="rounded-overlay border border-line">
              <CommandInput placeholder="Search commands and agents" />
              <CommandItems />
            </Command>
          )),
          btn("dialog", <CommandDialogDemo />),
        ],
      },
    ],
    tabs: [
      {
        title: "Tabs sizes",
        columns: 2,
        examples: (["default", "sm"] as const).map((size) =>
          btn(size, (
            <Tabs defaultValue="runs">
              <TabsList aria-label="Agent" size={size}>
                <TabsTrigger value="runs">Runs<TabsCount>42</TabsCount></TabsTrigger>
                <TabsTrigger value="settings">Settings</TabsTrigger>
                <TabsTrigger value="logs" disabled>Logs</TabsTrigger>
              </TabsList>
              <TabsContent value="runs" className="pt-3 type-body-sm text-text-2">42 runs this week.</TabsContent>
              <TabsContent value="settings" className="pt-3 type-body-sm text-text-2">Model and tools.</TabsContent>
            </Tabs>
          )),
        ),
      },
    ],
    breadcrumb: [
      {
        title: "Breadcrumb fit",
        columns: 2,
        examples: [
          btn("full", (
            <BreadcrumbTrail className="w-full" items={[{ label: "Agents", href: "#agents" }, { label: "refund-agent", href: "#refund-agent" }, { label: "run_8f2a91c0d4e5b6a7", id: true }]} />
          )),
          btn("folded", (
            <BreadcrumbTrail className="w-56" items={[{ label: "Workspace", href: "#workspace" }, { label: "Agents", href: "#agents" }, { label: "refund-agent", href: "#refund-agent" }, { label: "Runs", href: "#runs" }, { label: "run_8f2a91c0d4e5b6a7", id: true }]} />
          )),
        ],
      },
    ],
    steps: [
      {
        title: "Steps orientation",
        columns: 2,
        examples: [btn("horizontal", <StepsDemo value={2} />), btn("vertical", <StepsDemo value={2} orientation="vertical" />)],
      },
      {
        title: "Steps sizes",
        columns: 2,
        examples: [btn("default", <StepsDemo value={2} />), btn("sm", <StepsDemo value={2} size="sm" />)],
      },
    ],
    pagination: [
      {
        title: "Pagination sizes",
        columns: 2,
        examples: (["default", "sm"] as const).map((size) =>
          btn(size, <PaginationNav page={3} pages={24} size={size} getHref={(p) => `#page-${p}`} onPageChange={(_, e) => e.preventDefault()} />),
        ),
      },
      {
        title: "Pagination info",
        columns: 1,
        examples: [btn("range", <PaginationInfo from={51} to={100} total={1204} noun="runs" />)],
      },
    ],
    collapsible: [
      {
        title: "Collapsible",
        columns: 2,
        examples: [
          btn("single", (
            <Collapsible>
              <CollapsibleTrigger summary="1 of 6 failed" summaryStatus="fail">Tool calls</CollapsibleTrigger>
              <CollapsibleContent className="pt-2 type-body-sm text-text-2">orders.search, payments.refund and 4 more.</CollapsibleContent>
            </Collapsible>
          )),
          btn("single sm", (
            <Collapsible>
              <CollapsibleTrigger size="sm">Tool calls</CollapsibleTrigger>
              <CollapsibleContent className="pt-2 type-body-sm text-text-2">orders.search, payments.refund and 4 more.</CollapsibleContent>
            </Collapsible>
          )),
          ...(["framed", "plain"] as const).map((variant) =>
            btn(`group ${variant}`, (
              <CollapsibleGroup variant={variant} defaultValue={["plan"]}>
                {["plan", "search", "refund"].map((v) => (
                  <Collapsible key={v} value={v}>
                    <CollapsibleTrigger>{v === "plan" ? "Plan" : v === "search" ? "Search orders" : "Issue refund"}</CollapsibleTrigger>
                    <CollapsibleContent className="pb-2 type-body-sm text-text-2">Finished in 820 ms.</CollapsibleContent>
                  </Collapsible>
                ))}
              </CollapsibleGroup>
            )),
          ),
        ],
      },
    ],
    "filter-bar": [
      { title: "Filter bar", wide: true, columns: 1, examples: [btn("search, select, toggle and count", <FilterBarDemo />)] },
    ],
    table: [
      {
        title: "Table frames",
        wide: true,
        columns: 2,
        examples: (["card", "none"] as const).map((frame) =>
          btn(frame, (
            <Table aria-label="Runs" frame={frame} title={frame === "card" ? "Runs" : undefined} count={frame === "card" ? runs.length : undefined}>
              <TableHeader><TableRow><TableHead>Run</TableHead><TableHead>Status</TableHead><TableHead numeric>Duration</TableHead></TableRow></TableHeader>
              <TableBody>
                {runs.slice(0, 4).map((r, i) => (
                  <TableRow key={r.id} selected={i === 1}>
                    <TableCell mono>{r.id}</TableCell>
                    <TableCell><Status status={r.status} size="sm" /></TableCell>
                    <TableCell numeric>{(r.ms / 1000).toFixed(1)}s</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )),
        ),
      },
    ],
    "data-grid": [
      {
        title: "Data grid",
        wide: true,
        columns: 1,
        examples: [
          btn("sortable, selectable, paged", (
            <DataGrid aria-label="Runs" title="Runs" columns={runColumns} data={runs} getRowId={(r) => r.id} rowName={(r) => r.id} pageSize={4} noun="runs" />
          )),
        ],
      },
      {
        title: "Data grid states",
        wide: true,
        columns: 2,
        examples: [
          btn("loading", <DataGrid aria-label="Runs" title="Runs" columns={runColumns} data={[]} getRowId={(r) => r.id} loading loadingRows={3} />),
          btn("empty", <DataGrid aria-label="Runs" title="Runs" columns={runColumns} data={[]} getRowId={(r) => r.id} empty="No runs yet" />),
        ],
      },
    ],
    "bulk-action-bar": [
      {
        title: "Bulk action bar",
        columns: 1,
        examples: [
          btn("lead none", <BulkBarDemo count={3} lead="none" />),
          btn("lead primary", <BulkBarDemo count={3} lead="primary" />),
          btn("lead destructive, large count", <BulkBarDemo count={1204} lead="destructive" />),
        ],
      },
    ],
    timeline: [
      {
        title: "Timeline runs",
        wide: true,
        columns: 2,
        examples: [
          btn("passed", (
            <Timeline label="Run run_8f2a91" spans={[
              { id: "plan", label: "Plan", start: 0, end: 820, status: "ok" },
              { id: "search", label: "Search orders", start: 820, end: 4100, status: "ok", depth: 1, meta: "orders.search" },
              { id: "refund", label: "Issue refund", start: 4100, end: 6200, status: "ok", depth: 1, meta: "payments.refund" },
            ]} />
          )),
          btn("running and waiting", (
            <Timeline label="Run run_5a0f7e" now={7400} spans={[
              { id: "plan", label: "Plan", start: 0, end: 900, status: "ok" },
              { id: "search", label: "Search orders", start: 900, end: 5200, status: "warn", depth: 1, meta: "orders.search" },
              { id: "approve", label: "Approval", start: 5200, status: "waiting", depth: 1 },
            ]} />
          )),
        ],
      },
    ],
    "code-block": [
      {
        title: "Code block variants",
        wide: true,
        columns: 2,
        examples: [
          btn("block", <CodeBlock code={codeSample} language="ts" filename="agents/refund.ts" />),
          btn("command", <CodeBlock variant="command" code={"$ npx agents deploy refund-agent\nDeployed refund-agent v14"} />),
          btn("line numbers and highlight", <CodeBlock code={codeSample} language="ts" lineNumbers highlight="4-5" />),
          btn("no header", <CodeBlock code={codeSample} language="ts" header={false} />),
        ],
      },
    ],
    "json-view": [
      {
        title: "JSON view",
        wide: true,
        columns: 2,
        examples: [
          btn("toolbar", <JsonView data={toolOutput} label="payments.refund result" />),
          btn("no toolbar", <JsonView data={toolOutput} label="payments.refund result" toolbar={false} />),
        ],
      },
    ],
    "log-viewer": [
      {
        title: "Log viewer",
        wide: true,
        columns: 2,
        examples: [
          btn("default", <LogViewer label="Run run_8f2a91" lines={logLines} height={220} />),
          btn("toolbar", <LogViewer label="Run run_8f2a91" lines={logLines} height={220} toolbar />),
          btn("empty", <LogViewer label="Run run_9e1c22" lines={[]} height={160} />),
        ],
      },
    ],
    attachment: [
      {
        title: "Attachment states",
        columns: 2,
        examples: (["idle", "uploading", "processing", "done", "error"] as const).map((state) =>
          btn(state, (
            <Attachment state={state}>
              <AttachmentMedia><AttachmentGlyph type="application/pdf" name="refund-policy.pdf" /></AttachmentMedia>
              <AttachmentContent><AttachmentTitle>refund-policy.pdf</AttachmentTitle><AttachmentDescription>1.2 of 4.8 MB</AttachmentDescription></AttachmentContent>
              {state === "uploading" && <AttachmentProgress value={25} label="Uploading refund-policy.pdf" />}
            </Attachment>
          )),
        ),
      },
      {
        title: "Attachment drop",
        columns: 2,
        examples: [
          btn("zone", (
            <AttachmentDrop variant="zone" accept=".pdf,.csv" onFiles={() => undefined}>
              <AttachmentDropTitle>Drop files here</AttachmentDropTitle>
              <AttachmentDropDescription>PDF or CSV, up to 10 MB</AttachmentDropDescription>
            </AttachmentDrop>
          )),
          btn("drag reject", (
            <AttachmentDrop variant="zone" accept=".pdf" dragState="reject" onFiles={() => undefined}>
              <AttachmentDropTitle>Drop files here</AttachmentDropTitle>
              <AttachmentDropDescription>PDF only</AttachmentDropDescription>
            </AttachmentDrop>
          )),
        ],
      },
    ],
    chart: [
      {
        title: "Chart types",
        wide: true,
        columns: 2,
        examples: [
          btn("line", <Chart type="line" label="Calls" data={callsByDay} xKey="day" unit="count" config={callsConfig} legend />),
          btn("bar", <Chart type="bar" label="Calls" data={callsByDay} xKey="day" unit="count" config={callsConfig} legend />),
          btn("sparkline", <Chart type="sparkline" label="Calls" data={callsByDay.map((d) => d.calls)} frame="plain" />),
          btn("status", (
            <Chart type="status" label="Runs" frame="plain" noun={["run", "runs"]} data={callsByDay.map((d, i) => ({
              label: d.day, count: d.calls, status: i === 3 ? ("fail" as const) : i === 1 ? ("warn" as const) : ("ok" as const), issues: d.failed,
            }))} />
          )),
        ],
      },
      {
        title: "Chart states",
        wide: true,
        columns: 3,
        examples: [
          btn("loading", <Chart type="line" label="Calls" data={[]} xKey="day" config={callsConfig} loading height={140} />),
          btn("empty", <Chart type="line" label="Calls" data={[]} xKey="day" config={callsConfig} empty="No calls this week" height={140} />),
          btn("error", <Chart type="line" label="Calls" data={[]} xKey="day" config={callsConfig} error="Calls did not load" onRetry={() => undefined} height={140} />),
        ],
      },
    ],
  },
}
