"use client"

import { Avatar } from "@/components/glaze/ui/avatar"
import { Badge } from "@/components/glaze/ui/badge"
import { Button } from "@/components/glaze/ui/button"
import { Card, CardDescription, CardFooter, CardHeader, CardMeta, CardTitle } from "@/components/glaze/ui/card"
import { Checkbox } from "@/components/glaze/ui/checkbox"
import { Field, FieldDescription, FieldLabel } from "@/components/glaze/ui/field"
import { Input } from "@/components/glaze/ui/input"
import { Progress, ProgressLabel, ProgressValue } from "@/components/glaze/ui/progress"
import { SegmentedControl, SegmentedControlItem } from "@/components/glaze/ui/segmented-control"
import { Slider } from "@/components/glaze/ui/slider"
import { Status } from "@/components/glaze/ui/status"
import { Switch } from "@/components/glaze/ui/switch"
import { Tabs, TabsContent, TabsCount, TabsList, TabsTrigger } from "@/components/glaze/ui/tabs"

import type { SectionId } from "./sections"

export function GlazeSample({ section }: { section: SectionId }) {
  switch (section) {
    case "intro":
      return (
        <div className="flex flex-col gap-3">
          <h2 className="type-heading text-text-1">Glaze</h2>
          <p className="type-body text-text-2">
            Compact black and white for AI products. Greys are ink at alphas, colour only means status, and glass marks
            the one thing to press.
          </p>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 type-body-sm">
            <dt className="text-text-2">Font</dt>
            <dd className="text-text-1">Glaze Sans, with Geist standing in</dd>
            <dt className="text-text-2">Corners</dt>
            <dd className="text-text-1">Pills for every one-line control</dd>
            <dt className="text-text-2">Depth</dt>
            <dd className="text-text-1">No shadows, glass on the primary action</dd>
            <dt className="text-text-2">Icons</dt>
            <dd className="text-text-1">Phosphor, regular weight</dd>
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
            <Button variant="secondary" size="sm">Cancel</Button>
            <Button variant="confirm" size="sm">Approve refund</Button>
          </div>
        </div>
      )
    case "form":
      return (
        <div className="flex flex-col gap-5">
          <Field>
            <FieldLabel>Display name</FieldLabel>
            <Input defaultValue="Maya Chen" autoComplete="off" />
            <FieldDescription>Shown on everything you share.</FieldDescription>
          </Field>
          <Field orientation="horizontal">
            <FieldLabel>Email me a weekly summary</FieldLabel>
            <Switch defaultChecked />
          </Field>
          <label className="flex items-center gap-3 type-label text-text-1">
            <Checkbox defaultChecked />
            Share anonymous usage data
          </label>
          <Field>
            <FieldLabel>Daily request limit</FieldLabel>
            <Slider defaultValue={400} min={0} max={1000} step={50} showValue />
          </Field>
        </div>
      )
    case "choice":
      return (
        <div className="flex flex-col gap-5">
          <SegmentedControl defaultValue="week" aria-label="Time range">
            <SegmentedControlItem value="day">Day</SegmentedControlItem>
            <SegmentedControlItem value="week">Week</SegmentedControlItem>
            <SegmentedControlItem value="month">Month</SegmentedControlItem>
          </SegmentedControl>
          <Tabs defaultValue="activity">
            <TabsList aria-label="Account">
              <TabsTrigger value="activity">
                Activity<TabsCount>12</TabsCount>
              </TabsTrigger>
              <TabsTrigger value="settings">Settings</TabsTrigger>
            </TabsList>
            <TabsContent value="activity" className="pt-3 type-body-sm text-text-2">
              12 events since Monday.
            </TabsContent>
            <TabsContent value="settings" className="pt-3 type-body-sm text-text-2">
              Notifications and limits.
            </TabsContent>
          </Tabs>
        </div>
      )
    case "labels":
      return (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge>v14</Badge>
            <Badge variant="outline">Draft</Badge>
            <Badge variant="ok">Passed</Badge>
            <Badge variant="warn">Slow</Badge>
            <Badge variant="fail">Failed</Badge>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Status status="running" />
            <Status status="ok" />
            <Status status="warn" />
            <Status status="fail" />
          </div>
          <div className="flex items-center gap-2">
            <Avatar name="Maya Chen" size="lg" />
            <Avatar name="Tomás Reyes" size="lg" />
            <Avatar type="agent" name="Refund agent" size="lg" />
          </div>
        </div>
      )
    case "progress":
      return (
        <div className="flex flex-col gap-5">
          <Progress value={128} max={200}>
            <ProgressLabel>Refund eval</ProgressLabel>
            <ProgressValue>{(_, v) => `${v} of 200 tickets`}</ProgressValue>
          </Progress>
          <Progress value={920} max={1000} warnAt={800}>
            <ProgressLabel>Monthly usage</ProgressLabel>
            <ProgressValue>{(_, v) => `${v} of 1,000 requests`}</ProgressValue>
          </Progress>
        </div>
      )
    case "card":
      return (
        <Card>
          <CardHeader>
            <CardTitle>Weekly summary is ready</CardTitle>
            <CardDescription>148 conversations, 9 escalated to a person.</CardDescription>
          </CardHeader>
          <CardFooter>
            <CardMeta className="me-auto">2m ago</CardMeta>
            <Button size="sm" variant="secondary">
              Not now
            </Button>
            <Button size="sm">Open summary</Button>
          </CardFooter>
        </Card>
      )
  }
}
