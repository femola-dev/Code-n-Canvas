"use client"

import * as React from "react"
import type { ColumnDef } from "@tanstack/react-table"

import { Icon, ChevronLeft, ChevronRight, Copy, Search, Settings } from "@/components/quartz/icon"
import { Alert, AlertClose, AlertDescription, AlertTitle } from "@/components/quartz/ui/alert"
import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentDrop,
  AttachmentGlyph,
  AttachmentMedia,
  AttachmentProgress,
  AttachmentTitle,
} from "@/components/quartz/ui/attachment"
import { Avatar, AvatarGroup } from "@/components/quartz/ui/avatar"
import { Badge, CodeTag } from "@/components/quartz/ui/badge"
import { BreadcrumbTrail } from "@/components/quartz/ui/breadcrumb"
import { BulkAction, BulkActionBar } from "@/components/quartz/ui/bulk-action-bar"
import { Button } from "@/components/quartz/ui/button"
import { ButtonGroup, ButtonGroupMenu, ButtonGroupMenuItem, ButtonGroupText } from "@/components/quartz/ui/button-group"
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardMeta, CardTitle, CardTrigger } from "@/components/quartz/ui/card"
import { Chart } from "@/components/quartz/ui/chart"
import { Checkbox } from "@/components/quartz/ui/checkbox"
import { Chip, ChipGroup } from "@/components/quartz/ui/chip"
import { Code, CodeBlock, MaskedKey } from "@/components/quartz/ui/code-block"
import { Collapsible, CollapsibleContent, CollapsibleGroup, CollapsibleTrigger } from "@/components/quartz/ui/collapsible"
import { ComboboxField } from "@/components/quartz/ui/combobox"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@/components/quartz/ui/command"
import { CopyButton } from "@/components/quartz/ui/copy-button"
import { DataGrid, DataGridBody, DataGridCell, DataGridHead, DataGridHeader, DataGridRow, DataGridTable } from "@/components/quartz/ui/data-grid"
import { DataList, DataListItem, DataListLabel, DataListValue } from "@/components/quartz/ui/data-list"
import { DatePicker } from "@/components/quartz/ui/date-picker"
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
} from "@/components/quartz/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/quartz/ui/dropdown-menu"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/quartz/ui/empty-state"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/quartz/ui/field"
import { FilterBar, FilterBarAdd, FilterBarClear, FilterBarCount, FilterBarSearch, FilterBarSelect, FilterToggle } from "@/components/quartz/ui/filter-bar"
import { Input } from "@/components/quartz/ui/input"
import { Item, ItemContent, ItemDescription, ItemGroup, ItemMeta, ItemStatus, ItemTitle } from "@/components/quartz/ui/item"
import { JsonView } from "@/components/quartz/ui/json-view"
import { Kbd } from "@/components/quartz/ui/kbd"
import { LogViewer } from "@/components/quartz/ui/log-viewer"
import {
  PageHeader,
  PageHeaderActions,
  PageHeaderContent,
  PageHeaderDescription,
  PageHeaderRow,
  PageHeaderStat,
  PageHeaderStats,
  PageHeaderTitle,
} from "@/components/quartz/ui/page-header"
import { PaginationInfo, PaginationNav } from "@/components/quartz/ui/pagination"
import { Panel, PanelAction, PanelBody, PanelFooter, PanelHeader, PanelMeta, PanelTitle } from "@/components/quartz/ui/panel"
import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverInfo, PopoverTitle, PopoverTrigger } from "@/components/quartz/ui/popover"
import { Progress, ProgressItem, ProgressLabel, ProgressList, ProgressRing, ProgressValue } from "@/components/quartz/ui/progress"
import { RadioGroup, RadioGroupOption } from "@/components/quartz/ui/radio-group"
import { RelativeTime } from "@/components/quartz/ui/relative-time"
import { SegmentedControl, SegmentedControlItem } from "@/components/quartz/ui/segmented-control"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/quartz/ui/select"
import { Sheet, SheetAction, SheetBody, SheetClose, SheetContent, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/quartz/ui/sheet"
import { Skeleton, SkeletonText } from "@/components/quartz/ui/skeleton"
import { Slider } from "@/components/quartz/ui/slider"
import { Stat, StatDelta, StatGroup, StatLabel, StatTrend, StatValue } from "@/components/quartz/ui/stat"
import { InkSlot, Status } from "@/components/quartz/ui/status"
import { Switch } from "@/components/quartz/ui/switch"
import { DataTable, Table, TableBody, TableCell, TableHead, TableHeader, TableRow, selectColumn } from "@/components/quartz/ui/table"
import { Tabs, TabsContent, TabsCount, TabsList, TabsTrigger } from "@/components/quartz/ui/tabs"
import { Textarea } from "@/components/quartz/ui/textarea"
import { Timeline } from "@/components/quartz/ui/timeline"
import { Toaster, toast } from "@/components/quartz/ui/toast"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/quartz/ui/tooltip"
import { Truncate } from "@/components/quartz/ui/truncate"

import type { SystemCatalog } from "./types"

type QuartzName =
  | "button" | "button-group" | "copy-button"
  | "field" | "input" | "textarea" | "date-picker" | "combobox"
  | "checkbox" | "radio-group" | "switch" | "slider" | "select" | "segmented-control"
  | "badge" | "chip" | "status" | "stat" | "avatar" | "kbd" | "relative-time" | "truncate" | "item" | "card" | "panel" | "data-list"
  | "alert" | "toast" | "empty-state" | "skeleton" | "progress"
  | "dialog" | "sheet" | "popover" | "tooltip" | "dropdown-menu" | "command"
  | "tabs" | "breadcrumb" | "pagination" | "collapsible" | "page-header"
  | "table" | "filter-bar" | "timeline" | "data-grid" | "bulk-action-bar"
  | "code-block" | "json-view" | "log-viewer" | "attachment" | "chart"

// Sample data only: no request leaves the page. Times are fixed so the previews never change on their own.
const NOW = new Date("2026-10-20T09:30:00Z")
const minutesAgo = (m: number) => new Date(NOW.getTime() - m * 60_000)

const agents = ["support-agent", "billing-triage", "refund-agent", "returns-helper", "escalation-router"]
const languages = [
  { value: "en", label: "English" },
  { value: "es", label: "Spanish" },
  { value: "de", label: "German" },
]

type Run = { id: string; agent: string; ms: number; status: "ok" | "warn" | "fail" | "running" | "waiting" }
const runs: Run[] = [
  { id: "run_01J9ZKQX8M", agent: "support-agent", ms: 134_000, status: "ok" },
  { id: "run_01J9ZKR2T4", agent: "billing-triage", ms: 48_200, status: "fail" },
  { id: "run_01J9ZKR9B1", agent: "refund-agent", ms: 92_500, status: "warn" },
  { id: "run_01J9ZKS0C7", agent: "support-agent", ms: 12_900, status: "running" },
  { id: "run_01J9ZKS6D3", agent: "returns-helper", ms: 61_000, status: "waiting" },
]

const runColumns: ColumnDef<Run, any>[] = [ // eslint-disable-line @typescript-eslint/no-explicit-any
  selectColumn<Run>(),
  { accessorKey: "id", header: "Run", meta: { mono: true } },
  { accessorKey: "agent", header: "Agent" },
  { accessorKey: "ms", header: "Duration", meta: { unit: "duration" } },
  { accessorKey: "status", header: "Status", meta: { severity: true }, cell: ({ getValue }) => <Status status={getValue()} /> },
]

const ticketsByDay = [
  { day: "Mon", runs: 1204, escalated: 18 },
  { day: "Tue", runs: 1380, escalated: 22 },
  { day: "Wed", runs: 1122, escalated: 9 },
  { day: "Thu", runs: 1544, escalated: 31 },
  { day: "Fri", runs: 1610, escalated: 14 },
  { day: "Sat", runs: 820, escalated: 6 },
  { day: "Sun", runs: 760, escalated: 4 },
]
const ticketsConfig = { day: { label: "Day" }, runs: { label: "Runs", kind: "run" as const }, escalated: { label: "Escalated", kind: "agent" as const } }

const logLines = [
  { id: 1, time: NOW.getTime() - 9000, level: "info" as const, source: "plan", message: "Planning a reply for ticket 48213" },
  { id: 2, time: NOW.getTime() - 7000, level: "debug" as const, source: "kb.search", message: "Matched 3 help articles" },
  { id: 3, time: NOW.getTime() - 5000, level: "warn" as const, source: "policy", message: "Order is past the 30 day refund window" },
  { id: 4, time: NOW.getTime() - 3000, level: "info" as const, source: "approval", message: "Asked a person to approve the exception" },
  { id: 5, time: NOW.getTime() - 1000, level: "fail" as const, source: "payments", message: "Refund failed: card issuer declined the reversal" },
]

const toolOutput = {
  refund_id: "rf_2Q8x91",
  ticket: { id: 48213, channel: "email", tags: ["refund", "late"] },
  approved_by: "tomas.reyes",
  issued_at: "2026-10-20T09:28:41Z",
}

const codeSample = `import { Agent } from "@quartz/sdk"

export const support = new Agent({
  name: "support-agent",
  model: "quartz-large",
  tools: ["kb.search", "tickets.reply"],
  approval: ["payments.refund"],
})`

const ex = (label: string, node: React.ReactNode) => ({ label, node })

function DialogDemo({ role, confirmText, size }: { role?: "dialog" | "alertdialog"; confirmText?: string; size?: "sm" | "default" | "lg" }) {
  const [open, setOpen] = React.useState(false)
  return (
    <Dialog open={open} onOpenChange={setOpen} role={role} confirmText={confirmText}>
      <DialogTrigger render={<Button variant="secondary" />}>Open dialog</DialogTrigger>
      <DialogContent size={size}>
        <DialogHeader>
          <DialogTitle>{confirmText ? `Delete ${confirmText}` : "Rename agent"}</DialogTitle>
          <DialogDescription>
            {confirmText ? "Its runs, keys and prompts are removed for good." : "The new name shows in runs and logs from now on."}
          </DialogDescription>
        </DialogHeader>
        {confirmText && <DialogConfirmField />}
        <DialogFooter>
          <DialogClose>Cancel</DialogClose>
          <DialogAction variant={confirmText ? "destructive" : "primary"} onAction={() => undefined}>
            {confirmText ? "Delete agent" : "Save"}
          </DialogAction>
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
        <SheetHeader><SheetTitle>Edit support-agent</SheetTitle></SheetHeader>
        <SheetBody>
          <DataList>
            <DataListItem><DataListLabel>Model</DataListLabel><DataListValue>quartz-large</DataListValue></DataListItem>
            <DataListItem><DataListLabel>Tools</DataListLabel><DataListValue>kb.search, tickets.reply</DataListValue></DataListItem>
          </DataList>
        </SheetBody>
        <SheetFooter>
          <SheetClose>Cancel</SheetClose>
          <SheetAction onAction={() => undefined}>Save</SheetAction>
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
  const [channel, setChannel] = React.useState<string | null>(null)
  const [mine, setMine] = React.useState(false)
  const anySet = query !== "" || status.length > 0 || channel !== null || mine
  return (
    <FilterBar aria-label="Filter conversations">
      <FilterBarSearch value={query} onValueChange={setQuery} placeholder="Search conversations" shortcut={null} />
      <FilterBarSelect
        label="Status"
        multiple
        options={[
          { value: "open", label: "Open", count: 42 },
          { value: "waiting", label: "Waiting", count: 12 },
          { value: "escalated", label: "Escalated", count: 3 },
        ]}
        value={status}
        onValueChange={(v) => setStatus(v as string[])}
      />
      <FilterBarAdd
        label="Channel"
        options={[{ value: "chat", label: "Chat" }, { value: "email", label: "Email" }]}
        value={channel}
        onValueChange={setChannel}
      />
      <FilterToggle pressed={mine} onPressedChange={setMine}>Assigned to me</FilterToggle>
      <FilterBarCount shown={57} total={57} noun="conversations" />
      {anySet && <FilterBarClear onClick={() => { setQuery(""); setStatus([]); setChannel(null); setMine(false) }} />}
    </FilterBar>
  )
}

function EvalGrid() {
  const cases = [
    { id: "case_01", prompt: "Refund a late order", score: 0.92, pass: true },
    { id: "case_02", prompt: "Cancel a subscription", score: 0.61, pass: false },
    { id: "case_03", prompt: "Change a shipping address", score: 0.88, pass: true },
  ]
  return (
    <DataGrid rowCount={cases.length} colCount={4}>
      <DataGridTable aria-label="Eval cases" title="Eval cases" count="2 of 3 pass">
        <DataGridHeader>
          <DataGridRow index={-1}>
            <DataGridHead col={0}>Case</DataGridHead>
            <DataGridHead col={1}>Prompt</DataGridHead>
            <DataGridHead col={2}>Score</DataGridHead>
            <DataGridHead col={3}>Pass</DataGridHead>
          </DataGridRow>
        </DataGridHeader>
        <DataGridBody>
          {cases.map((c, row) => (
            <DataGridRow key={c.id} index={row}>
              <DataGridCell row={row} col={0} label={`Case for ${c.id}`} value={c.id} mono />
              <DataGridCell row={row} col={1} label={`Prompt for ${c.id}`} value={c.prompt} editor="text" onCommit={() => undefined} />
              <DataGridCell row={row} col={2} label={`Score for ${c.id}`} value={c.score} editor="number" onCommit={() => undefined} />
              <DataGridCell row={row} col={3} label={`Pass for ${c.id}`} value={c.pass} editor="boolean" onCommit={() => undefined} />
            </DataGridRow>
          ))}
        </DataGridBody>
      </DataGridTable>
    </DataGrid>
  )
}

export const quartzCatalog: SystemCatalog<QuartzName> = {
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
        examples: (["primary", "secondary", "ghost", "destructive", "link"] as const).map((v) => ex(v, <Button variant={v}>Continue</Button>)),
      },
      {
        title: "Button sizes",
        columns: 4,
        examples: [
          ex("xs", <Button size="xs">Continue</Button>),
          ex("sm", <Button size="sm">Continue</Button>),
          ex("default", <Button>Continue</Button>),
          ex("lg", <Button size="lg">Continue</Button>),
          ex("icon-xs", <Button size="icon-xs" variant="secondary" aria-label="Settings"><Icon icon={Settings} /></Button>),
          ex("icon-sm", <Button size="icon-sm" variant="secondary" aria-label="Settings"><Icon icon={Settings} /></Button>),
          ex("icon", <Button size="icon" variant="secondary" aria-label="Settings"><Icon icon={Settings} /></Button>),
          ex("icon-lg", <Button size="icon-lg" variant="secondary" aria-label="Settings"><Icon icon={Settings} /></Button>),
        ],
      },
      {
        title: "Button states",
        columns: 4,
        examples: [
          ex("rest", <Button>Continue</Button>),
          ex("arrow", <Button arrow>Continue</Button>),
          ex("disabled", <Button disabled>Continue</Button>),
          ex("pending", <Button pending pendingLabel="Continuing">Continue</Button>),
          ex("pressed", <Button variant="secondary" defaultPressed>Continue</Button>),
        ],
      },
    ],
    "button-group": [
      {
        title: "Button group",
        examples: [
          ex("split menu", (
            <ButtonGroup aria-label="Send">
              <Button>Send reply</Button>
              <ButtonGroupMenu label="More send options">
                <ButtonGroupMenuItem>Send and close</ButtonGroupMenuItem>
                <ButtonGroupMenuItem description="Waits for the customer">Send and snooze</ButtonGroupMenuItem>
              </ButtonGroupMenu>
            </ButtonGroup>
          )),
          ex("with text", (
            <ButtonGroup aria-label="Conversations">
              <Button variant="secondary" size="icon" aria-label="Previous conversation"><Icon icon={ChevronLeft} /></Button>
              <ButtonGroupText>2 of 14</ButtonGroupText>
              <Button variant="secondary" size="icon" aria-label="Next conversation"><Icon icon={ChevronRight} /></Button>
            </ButtonGroup>
          )),
          ex("vertical", (
            <ButtonGroup aria-label="Order" orientation="vertical">
              <Button variant="secondary">Move up</Button>
              <Button variant="secondary">Move down</Button>
            </ButtonGroup>
          )),
        ],
      },
    ],
    "copy-button": [
      {
        title: "Copy button",
        examples: [
          ex("ghost", <CopyButton value="tkt_48213" label="ticket ID" />),
          ex("secondary", <CopyButton value="tkt_48213" label="ticket ID" variant="secondary" />),
          ex("with label", <CopyButton value="tkt_48213" label="ticket ID" showLabel />),
          ex("copied", <CopyButton value="tkt_48213" label="ticket ID" showLabel forceState="copied" />),
          ex("failed", <CopyButton value="tkt_48213" label="ticket ID" showLabel forceState="failed" />),
          ex("disabled", <CopyButton value="tkt_48213" label="ticket ID" showLabel disabled />),
        ],
      },
    ],
    field: [
      {
        title: "Field orientation",
        columns: 2,
        examples: [
          ex("vertical", (
            <Field name="name">
              <FieldLabel>Agent name</FieldLabel>
              <Input defaultValue="support-agent" />
              <FieldDescription>Lowercase and dashes.</FieldDescription>
            </Field>
          )),
          ex("horizontal", (
            <Field name="autoReply" orientation="horizontal">
              <FieldLabel>Auto-reply to new tickets</FieldLabel>
              <Switch defaultChecked />
            </Field>
          )),
        ],
      },
      {
        title: "Field states",
        examples: [
          ex("optional", <Field name="queue"><FieldLabel optional>Queue</FieldLabel><Input defaultValue="billing" /></Field>),
          ex("invalid", (
            <Field name="name" invalid>
              <FieldLabel>Agent name</FieldLabel>
              <Input defaultValue="Support Agent" />
              <FieldError>Use lowercase letters and dashes.</FieldError>
            </Field>
          )),
          ex("disabled", <Field name="name" disabled><FieldLabel>Agent name</FieldLabel><Input defaultValue="support-agent" /></Field>),
        ],
      },
    ],
    input: [
      {
        title: "Input modes",
        columns: 2,
        examples: [
          ex("text", <Input aria-label="Queue name" placeholder="billing" />),
          ex("password", <Input mode="password" aria-label="Password" defaultValue="correct-horse-battery" />),
          ex("secret", <Input mode="secret" aria-label="API key" value="sk_demo_51HxQ8x9i0p0" noun="key" readOnly />),
          ex("copy", <Input mode="copy" aria-label="Webhook URL" value="https://hooks.example.com/support" />),
          ex("search", <Input mode="search" aria-label="Search tickets" placeholder="Search tickets" shortcutOwner={false} />),
          ex("number", <Input mode="number" aria-label="Concurrency" defaultValue={8} min={1} max={64} />),
          ex("otp", <Input mode="otp" aria-label="Verification code" length={6} />),
        ],
      },
      {
        title: "Input sizes",
        examples: (["sm", "default", "lg"] as const).map((size) => ex(size, <Input size={size} aria-label="Queue name" defaultValue="billing" />)),
      },
      {
        title: "Input states",
        columns: 4,
        examples: [
          ex("rest", <Input aria-label="Queue name" defaultValue="billing" />),
          ex("invalid", <Input aria-label="Queue name" defaultValue="billing" aria-invalid />),
          ex("disabled", <Input aria-label="Queue name" defaultValue="billing" disabled />),
          ex("read-only", <Input aria-label="Queue name" defaultValue="billing" readOnly />),
        ],
      },
    ],
    textarea: [
      {
        title: "Textarea",
        columns: 2,
        examples: [
          ex("with limit", <Textarea aria-label="Tool description" limit={120} defaultValue="Looks up an invoice by its number." />),
          ex("one row", <Textarea aria-label="Tool description" minRows={1} defaultValue="Looks up an invoice by its number." />),
          ex("resizable", <Textarea aria-label="Tool description" resizable defaultValue="Looks up an invoice by its number." />),
          ex("disabled", <Textarea aria-label="Tool description" disabled defaultValue="Looks up an invoice by its number." />),
        ],
      },
    ],
    "date-picker": [
      {
        title: "Date picker granularity",
        columns: 2,
        examples: [
          ex("date", <DatePicker aria-label="Snooze until" defaultValue={NOW} clearable />),
          ex("range", <DatePicker aria-label="Report range" mode="range" defaultValue={{ from: minutesAgo(60 * 24 * 7), to: NOW }} />),
          ex("datetime", <DatePicker aria-label="Run at" granularity="datetime" defaultValue={NOW} />),
          ex("time", <DatePicker aria-label="Quiet hours start" granularity="time" defaultValue="22:00" />),
        ],
      },
      {
        title: "Date picker sizes",
        examples: (["sm", "default", "lg"] as const).map((size) => ex(size, <DatePicker aria-label="Snooze until" size={size} defaultValue={NOW} />)),
      },
    ],
    combobox: [
      {
        title: "Combobox",
        columns: 2,
        examples: [
          ex("single", <ComboboxField aria-label="Agent" items={agents} placeholder="Search agents" showClear emptyText="No agents match." />),
          ex("multiple", <ComboboxField aria-label="Agents" items={agents} multiple defaultValue={["support-agent"]} placeholder="Add agents" />),
          ex("creatable email", <ComboboxField aria-label="Invite" items={[]} multiple creatable preset="email" placeholder="Add emails" />),
          ex("disabled", <ComboboxField aria-label="Agent" items={agents} placeholder="Search agents" disabled />),
        ],
      },
    ],
    checkbox: [
      {
        title: "Checkbox states",
        examples: [
          ex("unchecked", <label className="flex items-center gap-2 type-label"><Checkbox />Notify me about escalations</label>),
          ex("checked", <label className="flex items-center gap-2 type-label"><Checkbox defaultChecked />Notify me about escalations</label>),
          ex("mixed", <label className="flex items-center gap-2 type-label"><Checkbox indeterminate />Notify me about escalations</label>),
          ex("invalid", <label className="flex items-center gap-2 type-label"><Checkbox aria-invalid />Notify me about escalations</label>),
          ex("disabled", <label className="flex items-center gap-2 type-label"><Checkbox disabled />Notify me about escalations</label>),
          ex("read-only", <label className="flex items-center gap-2 type-label"><Checkbox readOnly defaultChecked />Notify me about escalations</label>),
        ],
      },
    ],
    "radio-group": [
      {
        title: "Radio group states",
        examples: [
          ex("rest", (
            <RadioGroup defaultValue="pro" aria-label="Plan">
              <RadioGroupOption value="hobby" label="Hobby" description="1,000 conversations a month." />
              <RadioGroupOption value="pro" label="Pro" description="10,000 conversations a month." />
            </RadioGroup>
          )),
          ex("invalid", (
            <RadioGroup aria-label="Plan" aria-invalid>
              <RadioGroupOption value="hobby" label="Hobby" description="1,000 conversations a month." />
              <RadioGroupOption value="pro" label="Pro" description="10,000 conversations a month." />
            </RadioGroup>
          )),
          ex("disabled", (
            <RadioGroup defaultValue="pro" aria-label="Plan" disabled>
              <RadioGroupOption value="hobby" label="Hobby" description="1,000 conversations a month." />
              <RadioGroupOption value="pro" label="Pro" description="10,000 conversations a month." />
            </RadioGroup>
          )),
        ],
      },
    ],
    switch: [
      {
        title: "Switch sizes",
        columns: 2,
        examples: (["default", "sm"] as const).map((size) => ex(size, <Switch aria-label="Auto-reply" size={size} defaultChecked />)),
      },
      {
        title: "Switch states",
        examples: [
          ex("off", <Switch aria-label="Auto-reply" />),
          ex("on", <Switch aria-label="Auto-reply" defaultChecked />),
          ex("pending", <Switch aria-label="Auto-reply" defaultChecked pending />),
          ex("invalid", <Switch aria-label="Auto-reply" aria-invalid />),
          ex("disabled", <Switch aria-label="Auto-reply" disabled />),
          ex("read-only", <Switch aria-label="Auto-reply" defaultChecked readOnly />),
        ],
      },
    ],
    slider: [
      {
        title: "Slider",
        examples: [
          ex("one value", <Slider aria-label="Concurrency" defaultValue={8} min={1} max={64} showValue />),
          ex("range", <Slider thumbLabels={["Minimum score", "Maximum score"]} defaultValue={[40, 90]} min={0} max={100} showValue />),
          ex("disabled", <Slider aria-label="Concurrency" defaultValue={8} min={1} max={64} showValue disabled />),
        ],
      },
    ],
    select: [
      {
        title: "Select sizes",
        examples: (["sm", "default", "lg"] as const).map((size) =>
          ex(size, (
            <Select items={languages} defaultValue="en">
              <SelectTrigger size={size} aria-label="Reply language"><SelectValue /></SelectTrigger>
              <SelectContent>{languages.map((l) => <SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>)}</SelectContent>
            </Select>
          )),
        ),
      },
      {
        title: "Select states",
        examples: [
          ex("placeholder", (
            <Select items={languages}>
              <SelectTrigger aria-label="Reply language"><SelectValue placeholder="Pick a language" /></SelectTrigger>
              <SelectContent>{languages.map((l) => <SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>)}</SelectContent>
            </Select>
          )),
          ex("invalid", (
            <Select items={languages}>
              <SelectTrigger aria-label="Reply language" aria-invalid><SelectValue placeholder="Pick a language" /></SelectTrigger>
              <SelectContent>{languages.map((l) => <SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>)}</SelectContent>
            </Select>
          )),
          ex("native", <Select native items={languages} defaultValue="en" aria-label="Reply language" />),
        ],
      },
    ],
    "segmented-control": [
      {
        title: "Segmented control sizes",
        examples: (["xs", "sm", "default"] as const).map((size) =>
          ex(size, (
            <SegmentedControl size={size} aria-label="Time range" defaultValue="24h">
              <SegmentedControlItem value="1h">1h</SegmentedControlItem>
              <SegmentedControlItem value="24h">24h</SegmentedControlItem>
              <SegmentedControlItem value="7d">7d</SegmentedControlItem>
            </SegmentedControl>
          )),
        ),
      },
      {
        title: "Segmented control options",
        examples: [
          ex("with counts", (
            <SegmentedControl aria-label="Tickets" defaultValue="open">
              <SegmentedControlItem value="open" count={42}>Open</SegmentedControlItem>
              <SegmentedControlItem value="waiting" count={12}>Waiting</SegmentedControlItem>
            </SegmentedControl>
          )),
          ex("multiple", (
            <SegmentedControl multiple aria-label="Levels" defaultValue={["info", "warn"]}>
              <SegmentedControlItem value="info">Info</SegmentedControlItem>
              <SegmentedControlItem value="warn">Warn</SegmentedControlItem>
              <SegmentedControlItem value="fail">Fail</SegmentedControlItem>
            </SegmentedControl>
          )),
          ex("fill", (
            <SegmentedControl fill aria-label="Time range" defaultValue="24h">
              <SegmentedControlItem value="1h">1h</SegmentedControlItem>
              <SegmentedControlItem value="24h">24h</SegmentedControlItem>
              <SegmentedControlItem value="7d" disabled>7d</SegmentedControlItem>
            </SegmentedControl>
          )),
        ],
      },
    ],
    badge: [
      {
        title: "Badge variants",
        columns: 4,
        examples: (["secondary", "outline", "ghost", "link"] as const).map((v) =>
          ex(v, v === "link" ? <Badge variant={v} render={<a href="#beta" />}>Beta</Badge> : <Badge variant={v}>Beta</Badge>),
        ),
      },
      {
        title: "Badge kinds and statuses",
        columns: 4,
        examples: [
          ...(["agent", "key", "run", "deploy", "model"] as const).map((kind) => ex(kind, <Badge kind={kind} />)),
          ex("warn", <Badge status="warn" />),
          ex("fail", <Badge status="fail" />),
          ex("count", <Badge count={1204} />),
        ],
      },
      {
        title: "Badge sizes",
        columns: 2,
        examples: [ex("default", <Badge kind="run" />), ex("sm", <Badge kind="run" size="sm" />)],
      },
      {
        title: "Code tag fills",
        examples: (["soft", "solid", "outline"] as const).map((fill) => ex(fill, <div className="flex gap-2"><CodeTag code={200} fill={fill} /><CodeTag code={429} fill={fill} /><CodeTag code={503} fill={fill} /></div>)),
      },
    ],
    chip: [
      {
        title: "Chip variants",
        examples: (["secondary", "ghost", "outline"] as const).map((variant) => ex(variant, <Chip variant={variant} count={12}>Waiting</Chip>)),
      },
      {
        title: "Chip sizes",
        examples: (["default", "sm", "xs"] as const).map((size) => ex(size, <Chip size={size} count={12}>Waiting</Chip>)),
      },
      {
        title: "Chip forms",
        examples: [
          ex("filter on", <Chip defaultPressed count={12}>Waiting</Chip>),
          ex("value", <ChipGroup aria-label="Recipients"><Chip onRemove={() => undefined}>maya@example.com</Chip></ChipGroup>),
          ex("invalid value", <ChipGroup aria-label="Recipients"><Chip onRemove={() => undefined} invalid>maya@example</Chip></ChipGroup>),
          ex("disabled", <Chip disabled>Waiting</Chip>),
        ],
      },
    ],
    status: [
      {
        title: "Status values",
        columns: 4,
        examples: (["idle", "queued", "running", "ok", "warn", "fail", "waiting"] as const).map((s) => ex(s, <Status status={s} />)),
      },
      {
        title: "Ink slot sizes",
        columns: 2,
        examples: [ex("default", <InkSlot>Waiting on you</InkSlot>), ex("sm", <InkSlot size="sm">Waiting on you</InkSlot>)],
      },
    ],
    stat: [
      {
        title: "Stat sizes",
        examples: (["default", "lg", "xl"] as const).map((size) =>
          ex(size, <Stat size={size}><StatLabel>Tickets today</StatLabel><StatValue>549</StatValue><StatDelta from={498} to={549} period="yesterday" /></Stat>),
        ),
      },
      {
        title: "Stat variants",
        columns: 2,
        examples: [
          ex("plain", <Stat><StatLabel>Tickets today</StatLabel><StatValue>549</StatValue><StatDelta from={498} to={549} period="yesterday" /></Stat>),
          ex("framed with trend", <Stat variant="framed" kind="run"><StatLabel>Runs today</StatLabel><StatValue>1,204</StatValue><StatTrend data={[820, 940, 1010, 980, 1120, 1204]} label="Runs, last 6 days" /></Stat>),
          ex("loading", <Stat loading><StatLabel>Tickets today</StatLabel><StatValue>549</StatValue></Stat>),
          ex("warn", <Stat status="warn"><StatLabel>Escalations</StatLabel><StatValue>31</StatValue><StatDelta from={14} to={31} period="yesterday" /></Stat>),
        ],
      },
      {
        title: "Stat group",
        wide: true,
        columns: 1,
        examples: [
          ex("framed", (
            <StatGroup>
              <Stat><StatLabel>Tickets</StatLabel><StatValue>549</StatValue></Stat>
              <Stat><StatLabel>Resolved</StatLabel><StatValue>512</StatValue></Stat>
              <Stat><StatLabel>Escalated</StatLabel><StatValue>9</StatValue></Stat>
            </StatGroup>
          )),
        ],
      },
    ],
    avatar: [
      {
        title: "Avatar types",
        examples: [ex("person", <Avatar name="Ana Marsh" />), ex("agent", <Avatar type="agent" name="Support agent" />), ex("source", <Avatar type="source" name="Help center" />)],
      },
      {
        title: "Avatar sizes",
        columns: 5,
        examples: (["2xs", "xs", "sm", "default", "lg"] as const).map((size) => ex(size, <Avatar name="Ana Marsh" size={size} />)),
      },
      {
        title: "Avatar group",
        columns: 1,
        examples: [ex("group", <AvatarGroup label="Assignees" max={4}>{["Ana Marsh", "Tomás Reyes", "Priya Nair", "Sam Okafor", "Lena Park"].map((n) => <Avatar key={n} name={n} />)}</AvatarGroup>)],
      },
    ],
    kbd: [
      { title: "Kbd", examples: [ex("single", <Kbd keys="esc" />), ex("combination", <Kbd keys="mod+k" />), ex("shift enter", <Kbd keys="shift+enter" />)] },
    ],
    "relative-time": [
      {
        title: "Relative time",
        examples: [
          ex("minutes", <RelativeTime date={minutesAgo(3)} now={NOW} />),
          ex("hours, long", <RelativeTime date={minutesAgo(180)} now={NOW} format="long" />),
          ex("days", <RelativeTime date={minutesAgo(60 * 50)} now={NOW} />),
        ],
      },
    ],
    truncate: [
      {
        title: "Truncate",
        columns: 2,
        examples: [
          ex("end", <div className="w-40"><Truncate>Refund requests from the spring sale</Truncate></div>),
          ex("middle", <div className="w-40"><Truncate position="middle">run_01J9ZKQX8M2V4E7Q</Truncate></div>),
        ],
      },
    ],
    item: [
      {
        title: "Item variants",
        columns: 2,
        examples: (["default", "framed"] as const).map((variant) =>
          ex(variant, (
            <Item variant={variant} kind="run">
              <ItemContent><ItemTitle>refund-eval</ItemTitle><ItemDescription>200 tickets</ItemDescription></ItemContent>
              <ItemStatus status="running" />
            </Item>
          )),
        ),
      },
      {
        title: "Item sizes",
        examples: (["default", "sm", "dense"] as const).map((size) =>
          ex(size, <Item size={size}><ItemContent><ItemTitle>refund-eval</ItemTitle></ItemContent><ItemMeta>2m ago</ItemMeta></Item>),
        ),
      },
      {
        title: "Item group",
        columns: 1,
        examples: [
          ex("with a selected row", (
            <ItemGroup aria-label="Runs">
              {runs.slice(0, 3).map((r, i) => (
                <Item key={r.id} kind="run" selected={i === 0}>
                  <ItemContent><ItemTitle>{r.agent}</ItemTitle><ItemDescription>{r.id}</ItemDescription></ItemContent>
                  <ItemStatus status={r.status} />
                </Item>
              ))}
            </ItemGroup>
          )),
        ],
      },
    ],
    card: [
      {
        title: "Card sizes",
        examples: (["sm", "default", "lg"] as const).map((size) =>
          ex(size, <Card size={size}><CardHeader><CardTitle>Tickets</CardTitle></CardHeader><CardContent>112 resolved, 9 escalated.</CardContent></Card>),
        ),
      },
      {
        title: "Card composition",
        columns: 2,
        examples: [
          ex("header action and footer", (
            <Card>
              <CardHeader>
                <CardTitle>Promote prompt v14</CardTitle>
                <CardDescription>It passed 196 of 200 tickets.</CardDescription>
                <CardAction><Button size="xs" variant="ghost">Compare</Button></CardAction>
              </CardHeader>
              <CardFooter><CardMeta>Eval finished 2m ago</CardMeta><Button size="sm" variant="secondary">Not now</Button><Button size="sm">Promote</Button></CardFooter>
            </Card>
          )),
          ex("collapsible", (
            <Card collapsible defaultOpen kind="run">
              <CardHeader><CardTrigger><CardTitle>Run details</CardTitle></CardTrigger></CardHeader>
              <CardContent>Started 3m ago by support-agent.</CardContent>
            </Card>
          )),
        ],
      },
    ],
    panel: [
      {
        title: "Panel",
        columns: 1,
        examples: [
          ex("header, body and footer", (
            <Panel>
              <PanelHeader><PanelTitle>Needs a look</PanelTitle><PanelMeta>3</PanelMeta><PanelAction><Button size="xs" variant="ghost">View all</Button></PanelAction></PanelHeader>
              <PanelBody>
                {runs.slice(1, 4).map((r) => (
                  <div key={r.id} className="rule-row flex items-center justify-between px-4"><span>{r.agent}</span><Status status={r.status} /></div>
                ))}
              </PanelBody>
              <PanelFooter>Updated 2m ago</PanelFooter>
            </Panel>
          )),
        ],
      },
    ],
    "data-list": [
      {
        title: "Data list variants",
        columns: 2,
        examples: (["plain", "framed"] as const).map((variant) =>
          ex(variant, (
            <DataList variant={variant}>
              <DataListItem><DataListLabel>Agent</DataListLabel><DataListValue>support-agent</DataListValue></DataListItem>
              <DataListItem><DataListLabel>Run</DataListLabel><DataListValue mono>run_01J9ZKQX8M</DataListValue></DataListItem>
              <DataListItem><DataListLabel>Tickets</DataListLabel><DataListValue numeric>1,204</DataListValue></DataListItem>
              <DataListItem><DataListLabel>Owner</DataListLabel><DataListValue /></DataListItem>
            </DataList>
          )),
        ),
      },
      {
        title: "Data list layout",
        columns: 2,
        examples: [
          ex("vertical", (
            <DataList orientation="vertical">
              <DataListItem><DataListLabel>Agent</DataListLabel><DataListValue>support-agent</DataListValue></DataListItem>
              <DataListItem><DataListLabel>Model</DataListLabel><DataListValue>quartz-large</DataListValue></DataListItem>
            </DataList>
          )),
          ex("sm", (
            <DataList size="sm">
              <DataListItem><DataListLabel>Agent</DataListLabel><DataListValue>support-agent</DataListValue></DataListItem>
              <DataListItem><DataListLabel>Model</DataListLabel><DataListValue>quartz-large</DataListValue></DataListItem>
            </DataList>
          )),
        ],
      },
    ],
    alert: [
      {
        title: "Alert statuses",
        examples: (["neutral", "warn", "fail"] as const).map((status) =>
          ex(status, (
            <Alert status={status} announce={false}>
              <AlertTitle>Reply limit at 82%</AlertTitle>
              <AlertDescription>New tickets queue at the limit.</AlertDescription>
              {status === "neutral" && <AlertClose />}
            </Alert>
          )),
        ),
      },
      {
        title: "Alert placement and size",
        columns: 2,
        examples: [
          ex("page", <Alert status="warn" placement="page" announce={false}><AlertTitle>Reply limit at 82%</AlertTitle></Alert>),
          ex("sm", <Alert status="warn" size="sm" announce={false}><AlertTitle>Reply limit at 82%</AlertTitle></Alert>),
        ],
      },
    ],
    toast: [
      {
        title: "Toast kinds",
        examples: [
          ex("default", <Button variant="secondary" onClick={() => toast("Copied ticket ID")}>Show toast</Button>),
          ex("success with action", (
            <Button variant="secondary" onClick={() => toast.success("Published refund-prompt v14", { description: "Version 14 is live.", action: { label: "View", onClick: () => undefined } })}>
              Show toast
            </Button>
          )),
          ex("warn", <Button variant="secondary" onClick={() => toast.warn("Reply limit at 82%")}>Show toast</Button>),
          ex("fail", <Button variant="secondary" onClick={() => toast.fail("Refund failed", { description: "The card issuer declined it." })}>Show toast</Button>),
          ex("loading", <Button variant="secondary" onClick={() => toast.loading("Running eval")}>Show toast</Button>),
        ],
      },
    ],
    "empty-state": [
      {
        title: "Empty state reasons",
        columns: 2,
        examples: (["empty", "no-results", "no-access", "error"] as const).map((reason) =>
          ex(reason, (
            <Empty reason={reason}>
              <EmptyHeader>
                <EmptyTitle>{{ empty: "No agents yet", "no-results": "No tickets match", "no-access": "You cannot see these runs", error: "Runs did not load" }[reason]}</EmptyTitle>
                <EmptyDescription>{{ empty: "Agents answer tickets and run evals.", "no-results": "Try another status.", "no-access": "Ask an admin for access.", error: "The server did not answer." }[reason]}</EmptyDescription>
              </EmptyHeader>
              <EmptyContent><Button size="sm" variant="secondary">{reason === "error" ? "Try again" : "Create agent"}</Button></EmptyContent>
            </Empty>
          )),
        ),
      },
      {
        title: "Empty state variants",
        columns: 2,
        examples: [
          ex("framed sm", <Empty size="sm"><EmptyHeader><EmptyTitle>No agents yet</EmptyTitle></EmptyHeader></Empty>),
          ex("plain", <Empty variant="plain"><EmptyHeader><EmptyTitle>No agents yet</EmptyTitle><EmptyDescription>Agents answer tickets and run evals.</EmptyDescription></EmptyHeader></Empty>),
        ],
      },
    ],
    skeleton: [
      {
        title: "Skeleton",
        examples: [
          ex("avatar and button", <div className="flex items-center gap-3"><Skeleton className="size-8 rounded-full" /><Skeleton className="h-(--control) w-24" /></div>),
          ex("heading", <SkeletonText type="heading-sm" />),
          ex("body lines", <SkeletonText type="body" lines={3} />),
        ],
      },
    ],
    progress: [
      {
        title: "Progress modes",
        columns: 2,
        examples: [
          ex("progress", <Progress value={62} aria-label="Nightly eval"><ProgressLabel>Nightly eval</ProgressLabel><ProgressValue /></Progress>),
          ex("meter near limit", <Progress mode="meter" value={86} aria-label="Reply limit"><ProgressLabel>Reply limit</ProgressLabel><ProgressValue /></Progress>),
          ex("indeterminate", <Progress value={null} aria-label="Indexing articles"><ProgressLabel>Indexing articles</ProgressLabel></Progress>),
          ex("kind", <Progress value={62} kind="run" aria-label="Nightly eval"><ProgressLabel>Nightly eval</ProgressLabel><ProgressValue /></Progress>),
          ex("warn", <Progress value={62} status="warn" aria-label="Nightly eval"><ProgressLabel>Nightly eval</ProgressLabel><ProgressValue /></Progress>),
          ex("fail", <Progress value={62} status="fail" aria-label="Nightly eval"><ProgressLabel>Nightly eval</ProgressLabel><ProgressValue /></Progress>),
        ],
      },
      {
        title: "Progress ring sizes",
        columns: 4,
        examples: ([12, 16, 20, 24] as const).map((size) => ex(`${size}px`, <ProgressRing size={size} label="Loading" />)),
      },
      {
        title: "Progress list",
        columns: 1,
        examples: [
          ex("items", (
            <ProgressList>
              <ProgressItem title="Index help center" status="done" />
              <ProgressItem title="Embed 1,204 tickets" status="running" value={62} />
              <ProgressItem title="Sync CRM" status="failed" detail="Token expired" onRetry={() => undefined} />
              <ProgressItem title="Rebuild search" status="queued" />
            </ProgressList>
          )),
        ],
      },
    ],
    dialog: [
      {
        title: "Dialog roles",
        examples: [ex("dialog", <DialogDemo />), ex("alertdialog", <DialogDemo role="alertdialog" />), ex("typed confirm", <DialogDemo role="alertdialog" confirmText="support-agent" />)],
      },
      {
        title: "Dialog sizes",
        examples: (["sm", "default", "lg"] as const).map((size) => ex(size, <DialogDemo size={size} />)),
      },
    ],
    sheet: [
      {
        title: "Sheet sides",
        columns: 4,
        examples: (["end", "start", "bottom", "top"] as const).map((side) => ex(side, <SheetDemo side={side} />)),
      },
    ],
    popover: [
      {
        title: "Popover opening",
        examples: [
          ex("click", (
            <Popover>
              <PopoverTrigger render={<Button variant="secondary" />}>Filter runs</PopoverTrigger>
              <PopoverContent align="start"><PopoverHeader><PopoverTitle>Status</PopoverTitle><PopoverDescription>Show runs that failed or warned.</PopoverDescription></PopoverHeader></PopoverContent>
            </Popover>
          )),
          ex("open on hover", (
            <Popover>
              <PopoverTrigger openOnHover render={<Button variant="secondary" />}>Filter runs</PopoverTrigger>
              <PopoverContent align="start"><PopoverHeader><PopoverTitle>Status</PopoverTitle><PopoverDescription>Show runs that failed or warned.</PopoverDescription></PopoverHeader></PopoverContent>
            </Popover>
          )),
          ex("info", <span className="flex items-center gap-1 type-label">Concurrency<PopoverInfo title="Concurrency">How many tickets the agent works on at once.</PopoverInfo></span>),
        ],
      },
    ],
    tooltip: [
      {
        title: "Tooltip sides",
        columns: 4,
        examples: (["top", "bottom", "left", "right"] as const).map((side) =>
          ex(side, (
            <Tooltip>
              <TooltipTrigger render={<Button variant="ghost" size="icon-sm" aria-label="Copy ticket ID" />}><Icon icon={Copy} /></TooltipTrigger>
              <TooltipContent side={side}>Copy ticket ID</TooltipContent>
            </Tooltip>
          )),
        ),
      },
      {
        title: "Tooltip shortcut",
        columns: 2,
        examples: [
          ex("none", <Tooltip><TooltipTrigger render={<Button variant="ghost" size="icon-sm" aria-label="Search" />}><Icon icon={Search} /></TooltipTrigger><TooltipContent>Search</TooltipContent></Tooltip>),
          ex("keys", <Tooltip><TooltipTrigger render={<Button variant="ghost" size="icon-sm" aria-label="Search" />}><Icon icon={Search} /></TooltipTrigger><TooltipContent shortcut={["⌘", "K"]}>Search</TooltipContent></Tooltip>),
        ],
      },
    ],
    "dropdown-menu": [
      {
        title: "Dropdown menu",
        examples: [
          ex("default", (
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="secondary" />}>Actions</DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem>Reassign</DropdownMenuItem>
                <DropdownMenuItem>Snooze</DropdownMenuItem>
                <DropdownMenuItem disabled>Merge</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive">Delete ticket</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )),
          ex("checkbox items", (
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="secondary" />}>View</DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuCheckboxItem defaultChecked>Show closed</DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem>Show spam</DropdownMenuCheckboxItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )),
          ex("context menu", (
            <DropdownMenu trigger="contextmenu">
              <DropdownMenuTrigger render={<div className="rounded-md border border-dashed border-hair px-3 py-4 type-body-sm text-text-2" />}>Right click here</DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem>Reassign</DropdownMenuItem>
                <DropdownMenuItem variant="destructive">Delete ticket</DropdownMenuItem>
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
          ex("inline", <Command className="rounded-xl border border-frame"><CommandInput placeholder="Search commands and agents" /><CommandItems /></Command>),
          ex("dialog", <CommandDialogDemo />),
        ],
      },
    ],
    tabs: [
      {
        title: "Tabs variants",
        columns: 2,
        examples: (["default", "line"] as const).map((variant) =>
          ex(variant, (
            <Tabs defaultValue="thread">
              <TabsList aria-label="Conversation" variant={variant}>
                <TabsTrigger value="thread">Thread</TabsTrigger>
                <TabsTrigger value="activity">Activity<TabsCount>1,204</TabsCount></TabsTrigger>
                <TabsTrigger value="notes" disabled>Notes</TabsTrigger>
              </TabsList>
              <TabsContent value="thread" className="pt-3 type-body-sm text-text-2">42 messages.</TabsContent>
              <TabsContent value="activity" className="pt-3 type-body-sm text-text-2">1,204 events.</TabsContent>
            </Tabs>
          )),
        ),
      },
      {
        title: "Tabs sizes",
        columns: 2,
        examples: (["default", "sm"] as const).map((size) =>
          ex(size, (
            <Tabs defaultValue="thread">
              <TabsList aria-label="Conversation" size={size}>
                <TabsTrigger value="thread">Thread</TabsTrigger>
                <TabsTrigger value="activity">Activity</TabsTrigger>
              </TabsList>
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
          ex("full", <BreadcrumbTrail className="w-full" items={[{ label: "Agents", href: "#agents" }, { label: "support-agent", href: "#support-agent" }, { label: "Runs" }]} />),
          ex("folded with ID", <BreadcrumbTrail className="w-56" items={[{ label: "Workspace", href: "#workspace" }, { label: "Agents", href: "#agents" }, { label: "support-agent", href: "#support-agent" }, { label: "run_01J9ZKQX8M2V4E7Q", id: true }]} />),
        ],
      },
    ],
    pagination: [
      {
        title: "Pagination modes",
        columns: 2,
        examples: [
          ex("numbered", <PaginationNav page={4} pages={24} getHref={(p) => `#page-${p}`} onPageClick={(_, e) => e.preventDefault()} />),
          ex("cursor", <PaginationNav page={4} hasNext getHref={(p) => `#page-${p}`} onPageClick={(_, e) => e.preventDefault()} />),
          ex("info", <PaginationInfo from={51} to={100} total={1204} noun="conversations" />),
        ],
      },
    ],
    collapsible: [
      {
        title: "Collapsible",
        columns: 2,
        examples: [
          ex("single", (
            <Collapsible>
              <CollapsibleTrigger summary="2 lines">Raw input</CollapsibleTrigger>
              <CollapsibleContent className="pt-2 type-body-sm text-text-2">run.start ticket=48213</CollapsibleContent>
            </Collapsible>
          )),
          ex("single with fail summary", (
            <Collapsible>
              <CollapsibleTrigger summary="1 of 6 failed" summaryStatus="fail">Tool calls</CollapsibleTrigger>
              <CollapsibleContent className="pt-2 type-body-sm text-text-2">kb.search, tickets.reply and 4 more.</CollapsibleContent>
            </Collapsible>
          )),
          ...(["framed", "plain"] as const).map((variant) =>
            ex(`group ${variant}`, (
              <CollapsibleGroup variant={variant} defaultValue={["plan"]}>
                {[["plan", "Plan"], ["search", "Search help center"], ["reply", "Draft reply"]].map(([v, label]) => (
                  <Collapsible key={v} value={v}>
                    <CollapsibleTrigger>{label}</CollapsibleTrigger>
                    <CollapsibleContent className="pb-2 type-body-sm text-text-2">Finished in 820 ms.</CollapsibleContent>
                  </Collapsible>
                ))}
              </CollapsibleGroup>
            )),
          ),
        ],
      },
    ],
    "page-header": [
      {
        title: "Page header sizes",
        wide: true,
        columns: 2,
        examples: (["default", "sm"] as const).map((size) =>
          ex(size, (
            <PageHeader size={size}>
              <PageHeaderRow>
                <PageHeaderContent>
                  <PageHeaderTitle>support-agent</PageHeaderTitle>
                  <PageHeaderDescription>Answers billing and refund tickets.</PageHeaderDescription>
                </PageHeaderContent>
                <PageHeaderActions><Button variant="secondary">Run eval</Button><Button>Publish</Button></PageHeaderActions>
              </PageHeaderRow>
              {size === "default" && (
                <PageHeaderStats>
                  <PageHeaderStat label="Tickets today" value="549" detail="vs 498" />
                  <PageHeaderStat label="Resolved" value="93%" />
                  <PageHeaderStat label="Escalated" value="9" />
                </PageHeaderStats>
              )}
            </PageHeader>
          )),
        ),
      },
    ],
    table: [
      {
        title: "Table, static",
        wide: true,
        columns: 1,
        examples: [
          ex("frame with title and a selected row", (
            <Table aria-label="Runs" title="Runs" count={runs.length}>
              <TableHeader><TableRow><TableHead>Run</TableHead><TableHead>Agent</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
              <TableBody>
                {runs.map((r, i) => (
                  <TableRow key={r.id} data-state={i === 1 ? "selected" : undefined}>
                    <TableCell className="type-code-sm">{r.id}</TableCell><TableCell>{r.agent}</TableCell><TableCell><Status status={r.status} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )),
        ],
      },
      {
        title: "Data table",
        wide: true,
        columns: 1,
        examples: [
          ex("sortable and selectable", <DataTable aria-label="Runs" title="Runs" kind="run" columns={runColumns} data={runs} getRowId={(r) => r.id} defaultSorting={[{ id: "status", desc: true }]} />),
        ],
      },
      {
        title: "Data table states",
        wide: true,
        columns: 2,
        examples: [
          ex("loading", <DataTable aria-label="Runs" title="Runs" columns={runColumns} data={[]} loading loadingRows={3} />),
          ex("empty", <DataTable aria-label="Runs" title="Runs" columns={runColumns} data={[]} empty="No runs yet." />),
        ],
      },
    ],
    "filter-bar": [
      { title: "Filter bar", wide: true, columns: 1, examples: [ex("search, select, add, toggle and count", <FilterBarDemo />)] },
    ],
    timeline: [
      {
        title: "Timeline bars",
        wide: true,
        columns: 2,
        examples: (["kind", "quiet"] as const).map((bars) =>
          ex(bars, (
            <Timeline label="Run run_01J9ZK" kind="run" bars={bars} now={7400} activeId="search" spans={[
              { id: "plan", label: "Plan", start: 0, end: 900, status: "ok" },
              { id: "search", label: "Search help center", start: 900, end: 4100, status: "ok", depth: 1, meta: "kb.search" },
              { id: "refund", label: "Issue refund", start: 4100, end: 5200, status: "fail", depth: 1, meta: "payments.refund" },
              { id: "approve", label: "Approval", start: 5200, status: "waiting", depth: 1 },
            ]} />
          )),
        ),
      },
    ],
    "data-grid": [
      { title: "Data grid", wide: true, columns: 1, examples: [ex("editable cells: text, number and boolean", <EvalGrid />)] },
    ],
    "bulk-action-bar": [
      {
        title: "Bulk action bar",
        columns: 1,
        examples: [
          ex("one selected", <BulkActionBar count={1} noun={["run", "runs"]} onClear={() => undefined}><BulkAction>Rerun</BulkAction><BulkAction status="fail">Delete</BulkAction></BulkActionBar>),
          ex("many selected", <BulkActionBar count={1204} noun={["run", "runs"]} onClear={() => undefined}><BulkAction>Rerun</BulkAction><BulkAction>Export</BulkAction><BulkAction status="fail">Delete</BulkAction></BulkActionBar>),
        ],
      },
    ],
    "code-block": [
      {
        title: "Code block variants",
        wide: true,
        columns: 2,
        examples: [
          ex("block", <CodeBlock code={codeSample} language="ts" filename="agents/support.ts" />),
          ex("command", <CodeBlock variant="command" code={"$ npx quartz deploy support-agent\nDeployed support-agent v14"} />),
          ex("highlighted lines, no numbers", <CodeBlock code={codeSample} language="ts" lineNumbers={false} highlight="5-6" />),
          ex("command with secret", <CodeBlock command="export QUARTZ_KEY=$KEY" secret="sk_demo_51HxQ8x9i0p0" />),
        ],
      },
      {
        title: "Inline code",
        columns: 2,
        examples: [
          ex("code", <p className="type-body-sm">Call <Code>tickets.reply</Code> to answer.</p>),
          ex("masked key", <MaskedKey prefix="sk_demo_" tail="i0p0" length={24} />),
        ],
      },
    ],
    "json-view": [
      {
        title: "JSON view",
        wide: true,
        columns: 2,
        examples: [ex("toolbar", <JsonView data={toolOutput} label="payments.refund result" />), ex("no toolbar", <JsonView data={toolOutput} label="payments.refund result" toolbar={false} />)],
      },
    ],
    "log-viewer": [
      {
        title: "Log viewer",
        wide: true,
        columns: 2,
        examples: [
          ex("default", <LogViewer label="Log for run_01J9ZK" lines={logLines} height={220} />),
          ex("toolbar", <LogViewer label="Log for run_01J9ZK" lines={logLines} height={220} toolbar />),
          ex("empty", <LogViewer label="Log for run_01J9ZL" lines={[]} height={160} />),
        ],
      },
    ],
    attachment: [
      {
        title: "Attachment states",
        columns: 2,
        examples: (["idle", "uploading", "processing", "done", "error"] as const).map((state) =>
          ex(state, (
            <Attachment state={state}>
              <AttachmentMedia><AttachmentGlyph type="application/pdf" name="refund-policy.pdf" /></AttachmentMedia>
              <AttachmentContent><AttachmentTitle>refund-policy.pdf</AttachmentTitle><AttachmentDescription>1.2 of 4.8 MB</AttachmentDescription></AttachmentContent>
              {state === "uploading" && <AttachmentProgress value={25} label="Uploading refund-policy.pdf" />}
            </Attachment>
          )),
        ),
      },
      {
        title: "Attachment layout",
        columns: 2,
        examples: [
          ex("sm", <Attachment size="sm"><AttachmentMedia><AttachmentGlyph type="text/csv" name="tickets.csv" /></AttachmentMedia><AttachmentContent><AttachmentTitle>tickets.csv</AttachmentTitle></AttachmentContent></Attachment>),
          ex("vertical", <Attachment orientation="vertical"><AttachmentMedia><AttachmentGlyph type="text/csv" name="tickets.csv" /></AttachmentMedia><AttachmentContent><AttachmentTitle>tickets.csv</AttachmentTitle><AttachmentDescription>82 KB</AttachmentDescription></AttachmentContent></Attachment>),
          ex("drop zone", <AttachmentDrop variant="zone" accept=".pdf,.csv" onFiles={() => undefined} />),
          ex("drag reject", <AttachmentDrop variant="zone" accept=".pdf" dragState="reject" onFiles={() => undefined} />),
        ],
      },
    ],
    chart: [
      {
        title: "Chart types",
        wide: true,
        columns: 2,
        examples: [
          ex("line", <Chart type="line" label="Runs, last 7 days" data={ticketsByDay} xKey="day" unit="count" config={ticketsConfig} />),
          ex("bar", <Chart type="bar" label="Runs, last 7 days" data={ticketsByDay} xKey="day" unit="count" config={ticketsConfig} />),
          ex("sparkline", <Chart type="sparkline" label="Runs" data={ticketsByDay.map((d) => d.runs)} kind="run" frame="plain" />),
          ex("status", (
            <Chart type="status" label="Runs" frame="plain" noun={["run", "runs"]} data={ticketsByDay.map((d, i) => ({
              label: d.day, count: d.runs, status: i === 3 ? ("fail" as const) : i === 1 ? ("warn" as const) : ("ok" as const), issues: d.escalated,
            }))} />
          )),
        ],
      },
      {
        title: "Chart states",
        wide: true,
        columns: 3,
        examples: [
          ex("loading", <Chart type="line" label="Runs" data={[]} xKey="day" config={ticketsConfig} loading height={140} />),
          ex("empty", <Chart type="line" label="Runs" data={[]} xKey="day" config={ticketsConfig} empty="No runs this week" height={140} />),
          ex("error", <Chart type="line" label="Runs" data={[]} xKey="day" config={ticketsConfig} error="Runs did not load" onRetry={() => undefined} height={140} />),
        ],
      },
    ],
  },
}
