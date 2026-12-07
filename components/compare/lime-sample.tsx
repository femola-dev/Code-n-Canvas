"use client"

import { Avatar } from "@/components/lime/ui/avatar"
import { Badge } from "@/components/lime/ui/badge"
import { Button } from "@/components/lime/ui/button"
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/lime/ui/card"
import { Checkbox } from "@/components/lime/ui/checkbox"
import { Field, FieldDescription, FieldLabel } from "@/components/lime/ui/field"
import { Input } from "@/components/lime/ui/input"
import { Progress } from "@/components/lime/ui/progress"
import { Segmented, SegmentedItem } from "@/components/lime/ui/segmented"
import { Slider } from "@/components/lime/ui/slider"
import { Status } from "@/components/lime/ui/status"
import { Switch } from "@/components/lime/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/lime/ui/tabs"

import type { SectionId } from "./sections"

export function LimeSample({ section }: { section: SectionId }) {
  switch (section) {
    case "intro":
      return (
        <div className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold text-fg">Lime</h2>
          <p className="text-base text-fg-2">
            A white page, warm grey surfaces and near-black text, with one acid lime on the main action. Built for
            consumer apps, money in particular.
          </p>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
            <dt className="text-fg-2">Font</dt>
            <dd className="text-fg">Hanken Grotesk</dd>
            <dt className="text-fg-2">Corners</dt>
            <dd className="text-fg">Pill buttons, softer panels</dd>
            <dt className="text-fg-2">Depth</dt>
            <dd className="text-fg">Grey steps, a soft shadow, glow on the main action</dd>
            <dt className="text-fg-2">Icons</dt>
            <dd className="text-fg">Carbon line icons</dd>
          </dl>
        </div>
      )
    case "actions":
      return (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary">Not now</Button>
            <Button>Save changes</Button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary">Keep draft</Button>
            <Button variant="destructive">Delete draft</Button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="solid" size="sm">
              Add money
            </Button>
            <Button variant="outline" size="sm">
              Edit
            </Button>
            <Button variant="ghost" size="sm">
              Cancel
            </Button>
          </div>
        </div>
      )
    case "form":
      return (
        <div className="flex flex-col gap-5">
          <Field name="displayName">
            <FieldLabel>Display name</FieldLabel>
            <Input defaultValue="Maya Chen" autoComplete="off" />
            <FieldDescription>Shown on everything you share.</FieldDescription>
          </Field>
          <label className="flex items-center justify-between gap-3 text-sm font-medium text-fg">
            Email me a weekly summary
            <Switch defaultChecked />
          </label>
          <label className="flex items-center gap-3 text-sm font-medium text-fg">
            <Checkbox defaultChecked />
            Share anonymous usage data
          </label>
          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium text-fg">Daily request limit</span>
            <Slider aria-label="Daily request limit" defaultValue={[400]} min={0} max={1000} step={50} showValue />
          </div>
        </div>
      )
    case "choice":
      return (
        <div className="flex flex-col gap-5">
          <Segmented defaultValue="week" aria-label="Time range">
            <SegmentedItem value="day">Day</SegmentedItem>
            <SegmentedItem value="week">Week</SegmentedItem>
            <SegmentedItem value="month">Month</SegmentedItem>
          </Segmented>
          <Tabs defaultValue="activity">
            <TabsList>
              <TabsTrigger value="activity">Activity</TabsTrigger>
              <TabsTrigger value="settings">Settings</TabsTrigger>
            </TabsList>
            <TabsContent value="activity" className="pt-3 text-sm text-fg-2">
              12 events since Monday.
            </TabsContent>
            <TabsContent value="settings" className="pt-3 text-sm text-fg-2">
              Notifications and limits.
            </TabsContent>
          </Tabs>
        </div>
      )
    case "labels":
      return (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge>Plus</Badge>
            <Badge variant="accent">New</Badge>
            <Badge variant="outline">Draft</Badge>
            <Badge variant="success">Paid</Badge>
            <Badge variant="warn">Due soon</Badge>
            <Badge variant="danger">Declined</Badge>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Status status="running" />
            <Status status="done" />
            <Status status="queued" />
            <Status status="failed" />
          </div>
          <div className="flex items-center gap-2">
            <Avatar name="Maya Chen" />
            <Avatar name="Tomás Reyes" />
            <Avatar name="Priya Nair" />
          </div>
        </div>
      )
    case "progress":
      return (
        <div className="flex flex-col gap-5">
          {[
            { label: "Refund eval", value: 128, max: 200, text: "128 of 200 tickets" },
            { label: "Monthly usage", value: 920, max: 1000, text: "920 of 1,000 requests" },
          ].map((bar) => (
            <div key={bar.label} className="flex flex-col gap-2">
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="font-medium text-fg">{bar.label}</span>
                <span className="text-fg-2 tabular-nums">{bar.text}</span>
              </div>
              <Progress value={bar.value} max={bar.max} label={bar.label} valueText={bar.text} />
            </div>
          ))}
        </div>
      )
    case "card":
      return (
        <Card>
          <CardHeader>
            <CardTitle>Weekly summary is ready</CardTitle>
            <CardDescription>148 conversations, 9 escalated to a person.</CardDescription>
          </CardHeader>
          <CardFooter className="flex-wrap gap-2">
            <Button size="sm" variant="secondary">
              Not now
            </Button>
            <Button size="sm">Open summary</Button>
          </CardFooter>
        </Card>
      )
  }
}
