"use client"

import * as React from "react"

import { Icon, Add, Cafe, Copy, ShoppingBag, Receipt, Wallet, PiggyBank } from "@/components/lime/icon"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/lime/ui/accordion"
import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/lime/ui/alert-dialog"
import { Amount, formatAmount } from "@/components/lime/ui/amount"
import { Avatar, AvatarGroup } from "@/components/lime/ui/avatar"
import { Badge } from "@/components/lime/ui/badge"
import { Balance } from "@/components/lime/ui/balance"
import { BillSchedule } from "@/components/lime/ui/bill-schedule"
import { Button } from "@/components/lime/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/lime/ui/card"
import { Checkbox } from "@/components/lime/ui/checkbox"
import { Chip } from "@/components/lime/ui/chip"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/lime/ui/collapsible"
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from "@/components/lime/ui/combobox"
import { CopyButton } from "@/components/lime/ui/copy-button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/lime/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/lime/ui/dropdown-menu"
import { Dropzone } from "@/components/lime/ui/dropzone"
import { Empty, EmptyActions, EmptyDescription, EmptyIcon, EmptyTitle } from "@/components/lime/ui/empty"
import { ErrorState } from "@/components/lime/ui/error-state"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/lime/ui/field"
import { Input } from "@/components/lime/ui/input"
import { Keypad } from "@/components/lime/ui/keypad"
import { List, ListIcon, ListItem } from "@/components/lime/ui/list"
import { ListItemMenu } from "@/components/lime/ui/list-item-menu"
import { PaymentDone } from "@/components/lime/ui/payment-done"
import { Popover, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger } from "@/components/lime/ui/popover"
import { Progress } from "@/components/lime/ui/progress"
import { Radio, RadioGroup } from "@/components/lime/ui/radio"
import { ScrollArea } from "@/components/lime/ui/scroll-area"
import { Segmented, SegmentedItem } from "@/components/lime/ui/segmented"
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/lime/ui/select"
import { Separator } from "@/components/lime/ui/separator"
import {
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/lime/ui/sheet"
import { Skeleton } from "@/components/lime/ui/skeleton"
import { Slider } from "@/components/lime/ui/slider"
import { Status } from "@/components/lime/ui/status"
import { Switch } from "@/components/lime/ui/switch"
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/lime/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/lime/ui/tabs"
import { Textarea } from "@/components/lime/ui/textarea"
import { ToastProvider, useToast } from "@/components/lime/ui/toast"
import { Toolbar, ToolbarButton, ToolbarSeparator, ToolbarToggle } from "@/components/lime/ui/toolbar"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/lime/ui/tooltip"

import type { SystemCatalog } from "./types"

type LimeName =
  | "button" | "copy-button" | "toolbar"
  | "field" | "input" | "textarea" | "select" | "combobox" | "dropzone" | "keypad"
  | "checkbox" | "radio" | "switch" | "slider" | "segmented" | "chip"
  | "badge" | "avatar" | "card" | "table" | "list" | "list-item-menu" | "progress" | "amount" | "balance" | "bill-schedule"
  | "status" | "empty" | "skeleton" | "error-state" | "toast" | "payment-done"
  | "dialog" | "alert-dialog" | "sheet" | "popover" | "dropdown-menu" | "tooltip"
  | "tabs" | "accordion" | "collapsible" | "separator" | "scroll-area"

// Sample data only: nothing here reaches a bank or a service. Dates are fixed so the previews never change.
const accounts = [
  { value: "checking", label: "Checking" },
  { value: "savings", label: "Savings" },
  { value: "vacation", label: "Vacation fund" },
]
const friends = ["Maya Chen", "Tomás Reyes", "Priya Nair", "Sam Okafor", "Lena Park"]
const merchants = ["Corner Coffee", "Fresh Market", "City Transit", "Bookshop on 5th", "Green Grocer", "Cinema 8", "Pharmacy Plus", "Bike Repair Co"]

const transactions = [
  { merchant: "Corner Coffee", date: "Oct 20", category: "Eating out", amount: -4.8 },
  { merchant: "Fresh Market", date: "Oct 19", category: "Groceries", amount: -62.14 },
  { merchant: "Payroll", date: "Oct 18", category: "Income", amount: 2140 },
  { merchant: "City Transit", date: "Oct 17", category: "Transport", amount: -2.75 },
]

const ex = (label: string, node: React.ReactNode) => ({ label, node })

function KeypadDemo({ decimal = true, disabled }: { decimal?: boolean; disabled?: boolean }) {
  const [value, setValue] = React.useState("42.5")
  return (
    <div className="flex flex-col gap-3">
      <p className="text-2xl font-semibold tabular-nums" aria-live="polite">${value || "0"}</p>
      <Keypad value={value} onValueChange={setValue} decimal={decimal} disabled={disabled} />
    </div>
  )
}

function ToastButton({ title, description, undo }: { title: string; description?: string; undo?: boolean }) {
  const toast = useToast()
  return (
    <Button
      variant="outline"
      onClick={() => toast.show({ title, description, action: undo ? { label: "Undo", onClick: () => undefined } : undefined })}
    >
      Show toast
    </Button>
  )
}

function DialogDemo({ size, showClose = true }: { size?: "sm" | "md" | "lg"; showClose?: boolean }) {
  const [open, setOpen] = React.useState(false)
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" />}>Open dialog</DialogTrigger>
      <DialogContent size={size} showClose={showClose}>
        <DialogHeader>
          <DialogTitle>Rename goal</DialogTitle>
          <DialogDescription>The new name shows on your profile and in shared links.</DialogDescription>
        </DialogHeader>
        <Field name="goal">
          <FieldLabel>Goal name</FieldLabel>
          <Input defaultValue="Vacation fund" />
        </Field>
        <DialogFooter>
          <DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose>
          <DialogClose render={<Button />}>Save name</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function AlertDialogDemo({ destructive }: { destructive: boolean }) {
  const [open, setOpen] = React.useState(false)
  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger render={<Button variant="outline" />}>Open alert dialog</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{destructive ? "Delete Vacation fund?" : "Turn on round-ups?"}</AlertDialogTitle>
          <AlertDialogDescription>
            {destructive
              ? "The goal and its 3 deposits are removed for good. The $240 saved goes back to Checking."
              : "Each purchase rounds up to the next dollar and the change moves to Savings."}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogClose render={<Button variant="secondary" />}>Cancel</AlertDialogClose>
          <AlertDialogClose render={<Button variant={destructive ? "destructive" : "primary"} />}>
            {destructive ? "Delete goal" : "Turn on"}
          </AlertDialogClose>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

function SheetDemo({ side }: { side: "auto" | "bottom" | "right" | "left" }) {
  const [open, setOpen] = React.useState(false)
  return (
    <Sheet side={side} open={open} onOpenChange={setOpen}>
      <SheetTrigger render={<Button variant="outline" />}>Open sheet</SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Corner Coffee</SheetTitle>
          <SheetDescription>Oct 20, paid with Checking</SheetDescription>
        </SheetHeader>
        <SheetBody>
          <p className="text-sm text-fg-2">Flat white and a croissant. Eating out this month: $86.40 of $120.</p>
        </SheetBody>
        <SheetFooter>
          <SheetClose render={<Button variant="secondary" />}>Close</SheetClose>
          <SheetClose render={<Button />}>Split bill</SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

function PopoverDemo({ side }: { side: "top" | "right" | "bottom" | "left" }) {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" />}>Split</PopoverTrigger>
      <PopoverContent side={side}>
        <PopoverTitle>Split this bill</PopoverTitle>
        <PopoverDescription>Maya and you each pay $31.07.</PopoverDescription>
      </PopoverContent>
    </Popover>
  )
}

function CombobxDemo({ disabled }: { disabled?: boolean }) {
  return (
    <Combobox items={friends} disabled={disabled}>
      <ComboboxInput aria-label="Send to" placeholder="Find a friend" showClear />
      <ComboboxContent>
        <ComboboxEmpty>No friends match that name.</ComboboxEmpty>
        <ComboboxList>{(name: string) => <ComboboxItem key={name} value={name}>{name}</ComboboxItem>}</ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}

export const limeCatalog: SystemCatalog<LimeName> = {
  Providers: ({ children }) => (
    <TooltipProvider>
      <ToastProvider>{children}</ToastProvider>
    </TooltipProvider>
  ),
  groups: {
    button: [
      {
        title: "Button variants",
        columns: 4,
        examples: (["primary", "solid", "secondary", "outline", "ghost", "destructive", "link"] as const).map((v) =>
          ex(v, <Button variant={v}>Continue</Button>),
        ),
      },
      {
        title: "Button sizes",
        examples: [
          ex("sm", <Button size="sm">Continue</Button>),
          ex("md", <Button size="md">Continue</Button>),
          ex("lg", <Button size="lg">Continue</Button>),
          ex("icon-sm", <Button size="icon-sm" aria-label="Add money"><Icon icon={Add} /></Button>),
          ex("icon", <Button size="icon" aria-label="Add money"><Icon icon={Add} /></Button>),
          ex("icon-lg", <Button size="icon-lg" aria-label="Add money"><Icon icon={Add} /></Button>),
        ],
      },
      {
        title: "Button states",
        columns: 4,
        examples: [
          ex("rest", <Button>Continue</Button>),
          ex("with icon", <Button icon={<Icon icon={Add} />}>Continue</Button>),
          ex("disabled", <Button disabled>Continue</Button>),
          ex("pending", <Button pending>Continue</Button>),
        ],
      },
    ],
    "copy-button": [
      {
        title: "Copy button",
        columns: 4,
        examples: [
          ex("ghost", <CopyButton value="https://pay.example.com/maya" label="Copy share link" />),
          ex("secondary", <CopyButton value="https://pay.example.com/maya" label="Copy share link" variant="secondary" />),
          ex("outline with text", <CopyButton value="https://pay.example.com/maya" label="Copy share link" variant="outline">Copy link</CopyButton>),
          ex("disabled", <CopyButton value="https://pay.example.com/maya" label="Copy share link" disabled />),
        ],
      },
    ],
    toolbar: [
      {
        title: "Toolbar",
        columns: 1,
        examples: [
          ex("buttons, separator and toggle", (
            <Toolbar aria-label="Transaction tools">
              <ToolbarButton>Split</ToolbarButton>
              <ToolbarButton>Add note</ToolbarButton>
              <ToolbarSeparator />
              <ToolbarToggle defaultPressed>Repeat</ToolbarToggle>
              <ToolbarButton disabled>Dispute</ToolbarButton>
            </Toolbar>
          )),
        ],
      },
    ],
    field: [
      {
        title: "Field controls",
        examples: [
          ex("input", (
            <Field name="handle">
              <FieldLabel>Payment handle</FieldLabel>
              <Input defaultValue="mayaslens" />
              <FieldDescription>Letters and numbers, shown after the @.</FieldDescription>
            </Field>
          )),
          ex("textarea", (
            <Field name="note">
              <FieldLabel>Note</FieldLabel>
              <Textarea defaultValue="For Friday dinner" />
            </Field>
          )),
          ex("select", (
            <Field name="account">
              <FieldLabel>Pay from</FieldLabel>
              <Select items={accounts} defaultValue="checking">
                <SelectTrigger />
                <SelectContent>{accounts.map((a) => <SelectItem key={a.value} value={a.value}>{a.label}</SelectItem>)}</SelectContent>
              </Select>
            </Field>
          )),
        ],
      },
      {
        title: "Field states",
        columns: 2,
        examples: [
          ex("invalid", (
            <Field name="handle" invalid>
              <FieldLabel>Payment handle</FieldLabel>
              <Input defaultValue="maya lens" />
              <FieldError match>Use letters and numbers only.</FieldError>
            </Field>
          )),
          ex("disabled", (
            <Field name="handle" disabled>
              <FieldLabel>Payment handle</FieldLabel>
              <Input defaultValue="mayaslens" />
            </Field>
          )),
        ],
      },
    ],
    input: [
      {
        title: "Input sizes",
        examples: (["sm", "md", "lg"] as const).map((size) => ex(size, <Input size={size} aria-label="Goal name" defaultValue="Vacation fund" />)),
      },
      {
        title: "Input states",
        columns: 4,
        examples: [
          ex("placeholder", <Input aria-label="Goal name" placeholder="Vacation fund" />),
          ex("invalid", <Input aria-label="Goal name" defaultValue="Vacation fund" aria-invalid />),
          ex("disabled", <Input aria-label="Goal name" defaultValue="Vacation fund" disabled />),
          ex("read-only", <Input aria-label="Goal name" defaultValue="Vacation fund" readOnly />),
        ],
      },
    ],
    textarea: [
      {
        title: "Textarea",
        columns: 2,
        examples: [
          ex("fixed", <Textarea aria-label="Note" defaultValue="For Friday dinner" />),
          ex("auto grow", <Textarea aria-label="Note" autoGrow defaultValue="For Friday dinner at the noodle place. Maya paid, I owe half plus the tip." />),
          ex("invalid", <Textarea aria-label="Note" aria-invalid defaultValue="" />),
          ex("disabled", <Textarea aria-label="Note" disabled defaultValue="For Friday dinner" />),
        ],
      },
    ],
    select: [
      {
        title: "Select sizes",
        examples: (["sm", "md", "lg"] as const).map((size) =>
          ex(size, (
            <Select items={accounts} defaultValue="checking">
              <SelectTrigger size={size} aria-label="Pay from" />
              <SelectContent>{accounts.map((a) => <SelectItem key={a.value} value={a.value}>{a.label}</SelectItem>)}</SelectContent>
            </Select>
          )),
        ),
      },
      {
        title: "Select states",
        examples: [
          ex("placeholder", (
            <Select items={accounts}>
              <SelectTrigger aria-label="Pay from" placeholder="Choose an account" />
              <SelectContent>{accounts.map((a) => <SelectItem key={a.value} value={a.value}>{a.label}</SelectItem>)}</SelectContent>
            </Select>
          )),
          ex("invalid", (
            <Select items={accounts}>
              <SelectTrigger aria-label="Pay from" placeholder="Choose an account" aria-invalid />
              <SelectContent>{accounts.map((a) => <SelectItem key={a.value} value={a.value}>{a.label}</SelectItem>)}</SelectContent>
            </Select>
          )),
          ex("disabled", (
            <Select items={accounts} defaultValue="checking" disabled>
              <SelectTrigger aria-label="Pay from" />
              <SelectContent>{accounts.map((a) => <SelectItem key={a.value} value={a.value}>{a.label}</SelectItem>)}</SelectContent>
            </Select>
          )),
        ],
      },
    ],
    combobox: [
      {
        title: "Combobox",
        columns: 2,
        examples: [ex("rest", <CombobxDemo />), ex("disabled", <CombobxDemo disabled />)],
      },
    ],
    dropzone: [
      {
        title: "Dropzone",
        columns: 2,
        examples: [
          ex("default", <Dropzone accept="image/*,.pdf" maxSize={10 * 1024 * 1024} title="Drop a receipt to start" hint="JPG, PNG or PDF, up to 10 MB" onFiles={() => undefined} />),
          ex("disabled", <Dropzone accept="image/*,.pdf" title="Drop a receipt to start" hint="JPG, PNG or PDF, up to 10 MB" onFiles={() => undefined} disabled />),
        ],
      },
    ],
    keypad: [
      {
        title: "Keypad",
        examples: [ex("decimal", <KeypadDemo />), ex("whole numbers", <KeypadDemo decimal={false} />), ex("disabled", <KeypadDemo disabled />)],
      },
    ],
    checkbox: [
      {
        title: "Checkbox states",
        examples: [
          ex("unchecked", <label className="flex items-center gap-3 text-sm"><Checkbox />Round up every purchase</label>),
          ex("checked", <label className="flex items-center gap-3 text-sm"><Checkbox defaultChecked />Round up every purchase</label>),
          ex("mixed", <label className="flex items-center gap-3 text-sm"><Checkbox indeterminate />Round up every purchase</label>),
          ex("invalid", <label className="flex items-center gap-3 text-sm"><Checkbox aria-invalid />Round up every purchase</label>),
          ex("disabled", <label className="flex items-center gap-3 text-sm"><Checkbox disabled />Round up every purchase</label>),
          ex("disabled checked", <label className="flex items-center gap-3 text-sm"><Checkbox disabled defaultChecked />Round up every purchase</label>),
        ],
      },
    ],
    radio: [
      {
        title: "Radio states",
        columns: 2,
        examples: [
          ex("rest", (
            <RadioGroup defaultValue="next" aria-label="Transfer speed" className="flex flex-col gap-3">
              <label className="flex items-center gap-3 text-sm"><Radio value="standard" />Standard, free</label>
              <label className="flex items-center gap-3 text-sm"><Radio value="next" />Next day, $0.50</label>
            </RadioGroup>
          )),
          ex("disabled", (
            <RadioGroup defaultValue="next" aria-label="Transfer speed" disabled className="flex flex-col gap-3">
              <label className="flex items-center gap-3 text-sm"><Radio value="standard" />Standard, free</label>
              <label className="flex items-center gap-3 text-sm"><Radio value="next" />Next day, $0.50</label>
            </RadioGroup>
          )),
        ],
      },
    ],
    switch: [
      {
        title: "Switch states",
        examples: [
          ex("off", <Switch aria-label="Round-ups" />),
          ex("on", <Switch aria-label="Round-ups" defaultChecked />),
          ex("disabled", <Switch aria-label="Round-ups" disabled />),
        ],
      },
    ],
    slider: [
      {
        title: "Slider",
        examples: [
          ex("one thumb", <Slider aria-label="Monthly savings in dollars" defaultValue={[150]} min={0} max={500} showValue />),
          ex("range", <Slider thumbLabels={["Lowest price", "Highest price"]} defaultValue={[20, 80]} min={0} max={200} showValue />),
          ex("disabled", <Slider aria-label="Monthly savings in dollars" defaultValue={[150]} min={0} max={500} showValue disabled />),
        ],
      },
    ],
    segmented: [
      {
        title: "Segmented sizes",
        columns: 2,
        examples: (["sm", "md"] as const).map((size) =>
          ex(size, (
            <Segmented aria-label="Period" defaultValue="month" size={size}>
              <SegmentedItem value="week">Week</SegmentedItem>
              <SegmentedItem value="month">Month</SegmentedItem>
              <SegmentedItem value="year">Year</SegmentedItem>
            </Segmented>
          )),
        ),
      },
      {
        title: "Segmented options",
        columns: 2,
        examples: [
          ex("fill", (
            <Segmented aria-label="Period" defaultValue="month" fill>
              <SegmentedItem value="week">Week</SegmentedItem>
              <SegmentedItem value="month">Month</SegmentedItem>
              <SegmentedItem value="year">Year</SegmentedItem>
            </Segmented>
          )),
          ex("disabled item", (
            <Segmented aria-label="Period" defaultValue="month">
              <SegmentedItem value="week">Week</SegmentedItem>
              <SegmentedItem value="month">Month</SegmentedItem>
              <SegmentedItem value="year" disabled>Year</SegmentedItem>
            </Segmented>
          )),
        ],
      },
    ],
    chip: [
      {
        title: "Chip states",
        columns: 4,
        examples: [
          ex("rest", <Chip>Groceries</Chip>),
          ex("chosen", <Chip defaultPressed>Groceries</Chip>),
          ex("removable", <Chip defaultPressed onRemove={() => undefined} removeLabel="Remove Groceries">Groceries</Chip>),
          ex("disabled", <Chip disabled>Groceries</Chip>),
        ],
      },
    ],
    badge: [
      {
        title: "Badge variants",
        examples: (["neutral", "accent", "outline", "success", "warn", "danger"] as const).map((v) => ex(v, <Badge variant={v}>Label</Badge>)),
      },
      {
        title: "Badge content",
        examples: [
          ex("text", <Badge>Plus</Badge>),
          ex("icon and text", <Badge><Icon icon={Receipt} size={12} />Receipt</Badge>),
          ex("count", <Badge>12</Badge>),
        ],
      },
    ],
    avatar: [
      {
        title: "Avatar sizes",
        columns: 4,
        examples: (["xs", "sm", "md", "lg"] as const).map((size) => ex(size, <Avatar name="Maya Chen" size={size} />)),
      },
      {
        title: "Avatar group",
        columns: 1,
        examples: [ex("group", <AvatarGroup aria-label="Split with">{friends.slice(0, 4).map((n) => <Avatar key={n} name={n} size="sm" />)}</AvatarGroup>)],
      },
    ],
    card: [
      {
        title: "Card variants",
        columns: 2,
        examples: (["surface", "outline", "raised", "glow"] as const).map((variant) =>
          ex(variant, (
            <Card variant={variant}>
              <CardHeader>
                <CardTitle>Vacation fund</CardTitle>
                <CardDescription>$290 of $480, due in June</CardDescription>
              </CardHeader>
            </Card>
          )),
        ),
      },
      {
        title: "Card composition",
        columns: 2,
        examples: [
          ex("content and footer", (
            <Card>
              <CardHeader><CardTitle>Vacation fund</CardTitle><CardDescription>$290 of $480, due in June</CardDescription></CardHeader>
              <CardContent><Progress value={290} max={480} label="Saved toward Vacation fund" valueText="$290 of $480" /></CardContent>
              <CardFooter><Button size="sm" variant="secondary">Add money</Button></CardFooter>
            </Card>
          )),
          ex("interactive", (
            <Card interactive href="#vacation-fund">
              <CardHeader><CardTitle>Vacation fund</CardTitle><CardDescription>$290 of $480, due in June</CardDescription></CardHeader>
            </Card>
          )),
        ],
      },
    ],
    table: [
      {
        title: "Table",
        wide: true,
        columns: 2,
        examples: [
          ex("rows with a selected row", (
            <Table>
              <TableCaption>Recent transactions</TableCaption>
              <TableHeader>
                <TableRow><TableHead scope="col">Merchant</TableHead><TableHead scope="col">Category</TableHead><TableHead scope="col" className="text-end">Amount</TableHead></TableRow>
              </TableHeader>
              <TableBody>
                {transactions.map((t, i) => (
                  <TableRow key={t.merchant} data-state={i === 1 ? "selected" : undefined}>
                    <TableCell>{t.merchant}</TableCell><TableCell>{t.category}</TableCell><TableCell className="text-end tabular-nums">{formatAmount(t.amount)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )),
          ex("empty", (
            <Table>
              <TableCaption>Recent transactions</TableCaption>
              <TableHeader>
                <TableRow><TableHead scope="col">Merchant</TableHead><TableHead scope="col">Category</TableHead><TableHead scope="col" className="text-end">Amount</TableHead></TableRow>
              </TableHeader>
              <TableBody><TableRow><TableCell colSpan={3} className="text-fg-2">No transactions yet.</TableCell></TableRow></TableBody>
            </Table>
          )),
        ],
      },
    ],
    list: [
      {
        title: "List variants",
        columns: 2,
        examples: (["plain", "grouped"] as const).map((variant) =>
          ex(variant, (
            <List variant={variant}>
              <ListItem leading={<ListIcon icon={Cafe} />} title="Corner Coffee" description="Today" trailing={formatAmount(-4.8)} href="#corner-coffee" />
              <ListItem leading={<ListIcon icon={ShoppingBag} />} title="Fresh Market" description="Yesterday" trailing={formatAmount(-62.14)} href="#fresh-market" />
            </List>
          )),
        ),
      },
      {
        title: "List trailing",
        columns: 2,
        examples: [
          ex("amount", <List><ListItem leading={<ListIcon icon={Wallet} />} title="Checking" trailing={formatAmount(1240)} /></List>),
          ex("chevron", <List><ListItem leading={<ListIcon icon={Wallet} />} title="Checking" href="#checking" chevron /></List>),
          ex("switch", <List><ListItem leading={<ListIcon icon={PiggyBank} />} title="Round-ups" trailing={<Switch aria-label="Round-ups" defaultChecked />} /></List>),
          ex("badge", <List><ListItem leading={<ListIcon icon={Wallet} />} title="Checking" trailing={<Badge variant="success">Paid</Badge>} /></List>),
        ],
      },
      {
        title: "List icon tones",
        columns: 4,
        examples: (["neutral", "accent", "success", "danger"] as const).map((tone) =>
          ex(tone, <List><ListItem leading={<ListIcon icon={Wallet} tone={tone} />} title="Checking" /></List>),
        ),
      },
      {
        title: "List states",
        columns: 2,
        examples: [
          ex("rest", <List><ListItem leading={<ListIcon icon={Cafe} />} title="Corner Coffee" href="#corner-coffee" /></List>),
          ex("disabled", <List><ListItem leading={<ListIcon icon={Cafe} />} title="Corner Coffee" href="#corner-coffee" disabled /></List>),
        ],
      },
    ],
    "list-item-menu": [
      {
        title: "List item menu",
        columns: 1,
        examples: [
          ex("row with menu", (
            <List>
              <ListItem
                leading={<ListIcon icon={Cafe} />}
                title="Corner Coffee"
                description="Today"
                trailing={formatAmount(-4.8)}
                menu={
                  <ListItemMenu label="More for Corner Coffee">
                    <DropdownMenuItem>Split bill</DropdownMenuItem>
                    <DropdownMenuItem>Add note</DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem destructive>Report a problem</DropdownMenuItem>
                  </ListItemMenu>
                }
              />
            </List>
          )),
        ],
      },
    ],
    progress: [
      {
        title: "Progress shapes",
        columns: 2,
        examples: [
          ex("bar", <Progress value={640} max={1000} label="Saved toward Vacation fund" valueText="$640 of $1,000" />),
          ex("ring", <Progress shape="ring" value={640} max={1000} label="Saved toward Vacation fund" valueText="$640 of $1,000">64%</Progress>),
        ],
      },
      {
        title: "Progress ring sizes",
        examples: (["sm", "md", "lg"] as const).map((size) =>
          ex(size, <Progress shape="ring" size={size} value={64} label="Saved toward Vacation fund">64%</Progress>),
        ),
      },
      {
        title: "Progress states",
        examples: [
          ex("empty", <Progress value={0} max={1000} label="Saved toward Vacation fund" valueText="$0 of $1,000" />),
          ex("part", <Progress value={640} max={1000} label="Saved toward Vacation fund" valueText="$640 of $1,000" />),
          ex("full", <Progress value={1000} max={1000} label="Saved toward Vacation fund" valueText="$1,000 of $1,000" />),
        ],
      },
    ],
    amount: [
      {
        title: "Amount tones",
        columns: 4,
        examples: (["neutral", "accent", "warn", "danger"] as const).map((tone) => ex(tone, <Amount value={-50} tone={tone} />)),
      },
      {
        title: "Amount sizes",
        examples: (["sm", "md", "lg"] as const).map((size) => ex(size, <Amount value={-50} size={size} />)),
      },
      {
        title: "Amount formats",
        columns: 4,
        examples: [
          ex("exact", <Amount value={-50.25} />),
          ex("approximate", <Amount value={-50.25} approximate />),
          ex("at least", <Amount value={-50.25} atLeast />),
          ex("compact", <Amount value={-1250} compact />),
          ex("signed income", <Amount value={2140} signed />),
          ex("tight", <Amount value={-50} available={60} />),
          ex("insufficient", <Amount value={-50} available={20} />),
          ex("comfortable", <Amount value={-50} available={1240} />),
        ],
      },
    ],
    balance: [
      {
        title: "Balance",
        columns: 2,
        examples: [ex("rest", <Balance value={1240} onClick={() => undefined} />), ex("low", <Balance value={18.4} low onClick={() => undefined} />)],
      },
    ],
    "bill-schedule": [
      {
        title: "Bill schedule",
        columns: 1,
        examples: [
          ex("autopay, manual, paid and not covered", (
            <BillSchedule
              available={300}
              bills={[
                { name: "Phone", due: new Date("2026-10-08T12:00:00Z"), amount: -45, pay: "autopay", paid: true },
                { name: "Rent share", due: new Date("2026-10-24T12:00:00Z"), amount: -450, pay: "manual" },
                { name: "Streaming", due: new Date("2026-10-28T12:00:00Z"), amount: -12.99, pay: "autopay" },
              ]}
            />
          )),
        ],
      },
    ],
    status: [
      {
        title: "Status values",
        examples: (["queued", "running", "done", "failed", "canceled"] as const).map((s) => ex(s, <Status status={s} />)),
      },
    ],
    empty: [
      {
        title: "Empty content",
        columns: 2,
        examples: [
          ex("first use", (
            <Empty>
              <EmptyIcon><Icon icon={Wallet} size={24} /></EmptyIcon>
              <EmptyTitle>No transactions yet</EmptyTitle>
              <EmptyDescription>Add a card and your spending shows up here.</EmptyDescription>
              <EmptyActions><Button>Add a card</Button></EmptyActions>
            </Empty>
          )),
          ex("no results", (
            <Empty>
              <EmptyTitle>No transactions match</EmptyTitle>
              <EmptyDescription>Try another category or month.</EmptyDescription>
            </Empty>
          )),
          ex("two actions", (
            <Empty>
              <EmptyTitle>No goals yet</EmptyTitle>
              <EmptyDescription>Save toward something specific.</EmptyDescription>
              <EmptyActions><Button variant="secondary">See examples</Button><Button>Create goal</Button></EmptyActions>
            </Empty>
          )),
        ],
      },
    ],
    skeleton: [
      {
        title: "Skeleton shapes",
        examples: [
          ex("text", <Skeleton className="w-32" />),
          ex("circle", <Skeleton shape="circle" />),
          ex("block", <Skeleton shape="block" className="w-full" />),
        ],
      },
    ],
    "error-state": [
      {
        title: "Error state layouts",
        columns: 2,
        examples: [
          ex("block with retry", <ErrorState title="Couldn't load your activity" description="Your money is safe. Try again." onRetry={() => undefined} />),
          ex("inline", <ErrorState layout="inline" title="Couldn't load your activity" onRetry={() => undefined} />),
          ex("retrying", <ErrorState title="Couldn't load your activity" description="Your money is safe. Try again." onRetry={() => undefined} retrying />),
          ex("without retry", <ErrorState title="Couldn't load your activity" description="Your money is safe." />),
        ],
      },
    ],
    toast: [
      {
        title: "Toast",
        examples: [
          ex("title", <ToastButton title="Moved $50 to Vacation fund" />),
          ex("with description", <ToastButton title="Moved $50 to Vacation fund" description="It arrives today." />),
          ex("with undo", <ToastButton title="Moved $50 to Vacation fund" undo />),
        ],
      },
    ],
    "payment-done": [
      {
        title: "Payment done states",
        examples: (["sending", "sent", "undone"] as const).map((state) =>
          ex(state, <PaymentDone to="Maya Chen" amount={-45} detail="From Checking, arrives today" leading={<Avatar name="Maya Chen" />} state={state} onUndo={() => undefined} />),
        ),
      },
    ],
    dialog: [
      {
        title: "Dialog sizes",
        examples: (["sm", "md", "lg"] as const).map((size) => ex(size, <DialogDemo size={size} />)),
      },
      {
        title: "Dialog close button",
        columns: 2,
        examples: [ex("shown", <DialogDemo />), ex("hidden", <DialogDemo showClose={false} />)],
      },
    ],
    "alert-dialog": [
      {
        title: "Alert dialog confirm",
        columns: 2,
        examples: [ex("destructive", <AlertDialogDemo destructive />), ex("primary", <AlertDialogDemo destructive={false} />)],
      },
    ],
    sheet: [
      {
        title: "Sheet sides",
        columns: 4,
        examples: (["auto", "bottom", "right", "left"] as const).map((side) => ex(side, <SheetDemo side={side} />)),
      },
    ],
    popover: [
      {
        title: "Popover sides",
        columns: 4,
        examples: (["bottom", "top", "right", "left"] as const).map((side) => ex(side, <PopoverDemo side={side} />)),
      },
    ],
    "dropdown-menu": [
      {
        title: "Dropdown menu items",
        columns: 2,
        examples: [
          ex("items and destructive", (
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="outline" />}>Vacation fund</DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem>Rename</DropdownMenuItem>
                <DropdownMenuItem>Duplicate</DropdownMenuItem>
                <DropdownMenuItem disabled>Share</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem destructive>Delete goal</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )),
          ex("checkbox and radio items", (
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="outline" />}>View</DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuCheckboxItem defaultChecked>Show pending</DropdownMenuCheckboxItem>
                <DropdownMenuSeparator />
                <DropdownMenuRadioGroup defaultValue="date">
                  <DropdownMenuRadioItem value="date">Sort by date</DropdownMenuRadioItem>
                  <DropdownMenuRadioItem value="amount">Sort by amount</DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          )),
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
              <TooltipTrigger render={<Button variant="ghost" size="icon" aria-label="Copy link" />}><Icon icon={Copy} /></TooltipTrigger>
              <TooltipContent side={side}>Copy link</TooltipContent>
            </Tooltip>
          )),
        ),
      },
    ],
    tabs: [
      {
        title: "Tabs",
        columns: 1,
        examples: [
          ex("with a disabled tab", (
            <Tabs defaultValue="activity">
              <TabsList>
                <TabsTrigger value="activity">Activity</TabsTrigger>
                <TabsTrigger value="scheduled">Scheduled</TabsTrigger>
                <TabsTrigger value="statements" disabled>Statements</TabsTrigger>
              </TabsList>
              <TabsContent value="activity" className="pt-3 text-sm text-fg-2">4 transactions this week.</TabsContent>
              <TabsContent value="scheduled" className="pt-3 text-sm text-fg-2">2 bills coming up.</TabsContent>
            </Tabs>
          )),
        ],
      },
    ],
    accordion: [
      {
        title: "Accordion",
        columns: 2,
        examples: [false, true].map((multiple) =>
          ex(multiple ? "multiple" : "single", (
            <Accordion defaultValue={["round-ups"]} multiple={multiple}>
              <AccordionItem value="round-ups">
                <AccordionTrigger>How do round-ups work?</AccordionTrigger>
                <AccordionContent>Each purchase rounds up to the next dollar.</AccordionContent>
              </AccordionItem>
              <AccordionItem value="fees">
                <AccordionTrigger>Are there fees?</AccordionTrigger>
                <AccordionContent>Standard transfers are free. Next day costs $0.50.</AccordionContent>
              </AccordionItem>
              <AccordionItem value="limits" disabled>
                <AccordionTrigger>What are the limits?</AccordionTrigger>
                <AccordionContent>Up to $2,500 a day.</AccordionContent>
              </AccordionItem>
            </Accordion>
          )),
        ),
      },
    ],
    collapsible: [
      {
        title: "Collapsible",
        columns: 2,
        examples: [
          ex("closed", (
            <Collapsible>
              <CollapsibleTrigger>Why this amount?</CollapsibleTrigger>
              <CollapsibleContent className="text-sm text-fg-2">Your half of Friday dinner, $62.14 split two ways.</CollapsibleContent>
            </Collapsible>
          )),
          ex("open", (
            <Collapsible defaultOpen>
              <CollapsibleTrigger>Why this amount?</CollapsibleTrigger>
              <CollapsibleContent className="text-sm text-fg-2">Your half of Friday dinner, $62.14 split two ways.</CollapsibleContent>
            </Collapsible>
          )),
        ],
      },
    ],
    separator: [
      {
        title: "Separator",
        columns: 2,
        examples: [
          ex("horizontal", <div className="flex flex-col gap-3 text-sm"><span>Checking</span><Separator /><span>Savings</span></div>),
          ex("vertical", <div className="flex h-5 items-center gap-3 text-sm"><span>24 paid</span><Separator orientation="vertical" /><span>12 pending</span></div>),
        ],
      },
    ],
    "scroll-area": [
      {
        title: "Scroll area",
        columns: 2,
        examples: [
          ex("vertical", (
            <ScrollArea className="h-40 w-full" aria-label="Merchants">
              <ul className="flex flex-col gap-2 pe-3 text-sm">{merchants.map((m) => <li key={m}>{m}</li>)}</ul>
            </ScrollArea>
          )),
          ex("horizontal", (
            <ScrollArea orientation="horizontal" className="w-full" aria-label="Categories">
              <div className="flex gap-2 pb-3">{merchants.map((m) => <Chip key={m}>{m}</Chip>)}</div>
            </ScrollArea>
          )),
        ],
      },
    ],
  },
}
