"use client"

import { Avatar } from "@/components/quartz/ui/avatar"
import { Badge } from "@/components/quartz/ui/badge"
import { Button } from "@/components/quartz/ui/button"
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardMeta,
  CardTitle,
} from "@/components/quartz/ui/card"
import { Checkbox } from "@/components/quartz/ui/checkbox"
import { Field, FieldDescription, FieldLabel } from "@/components/quartz/ui/field"
import { Input } from "@/components/quartz/ui/input"
import { Progress, ProgressLabel, ProgressValue } from "@/components/quartz/ui/progress"
import { SegmentedControl, SegmentedControlItem } from "@/components/quartz/ui/segmented-control"
import { Slider } from "@/components/quartz/ui/slider"
import { Status } from "@/components/quartz/ui/status"
import { Switch } from "@/components/quartz/ui/switch"
import { Tabs, TabsContent, TabsCount, TabsList, TabsTrigger } from "@/components/quartz/ui/tabs"

import type { SectionId } from "./sections"

export function QuartzSample({ section }: { section: SectionId }) {
  switch (section) {
    case "intro":
      return (
        <div className="flex flex-col gap-3">
          <h2 className="type-heading text-text-1">Quartz</h2>
          <p className="type-body text-text-2">
            A black and white chassis with five muted hues that name kinds of things, and amber and red kept for
            trouble. Built for agent consoles and AI support.
          </p>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 type-body-sm">
            <dt className="text-text-2">Font</dt>
            <dd className="text-text-1">Quartz Sans, with the system sans standing in</dd>
            <dt className="text-text-2">Corners</dt>
            <dd className="text-text-1">6px controls, 10px frames</dd>
            <dt className="text-text-2">Depth</dt>
            <dd className="text-text-1">Flat, with a shadow only on overlays</dd>
            <dt className="text-text-2">Icons</dt>
            <dd className="text-text-1">Font Awesome, solid</dd>
          </dl>
        </div>
      )
    case "actions":
      return (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary">Not now</Button>
            <Button variant="primary">Save changes</Button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary">Keep draft</Button>
            <Button variant="destructive">Delete draft</Button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="ghost" size="sm">
              Cancel
            </Button>
            <Button variant="link" size="sm">
              View run history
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
          <label className="flex items-center justify-between gap-3 type-label text-text-1">
            Email me a weekly summary
            <Switch defaultChecked />
          </label>
          <label className="flex items-center gap-3 type-label text-text-1">
            <Checkbox defaultChecked />
            Share anonymous usage data
          </label>
          <div className="flex flex-col gap-2">
            <span className="type-label text-text-1">Daily request limit</span>
            <Slider aria-label="Daily request limit" defaultValue={400} min={0} max={1000} step={50} showValue />
          </div>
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
            <Badge>Beta</Badge>
            <Badge kind="agent" />
            <Badge kind="run" />
            <Badge kind="model" />
            <Badge status="warn">Slow</Badge>
            <Badge status="fail">Failed</Badge>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Status status="running" />
            <Status status="ok" />
            <Status status="warn" />
            <Status status="fail" />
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
          <Progress value={128} max={200} aria-label="Refund eval">
            <ProgressLabel>Refund eval</ProgressLabel>
            <ProgressValue>{(_, v) => `${v} of 200 tickets`}</ProgressValue>
          </Progress>
          <Progress value={920} max={1000} aria-label="Monthly usage">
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
            <Button size="sm" variant="primary">
              Open summary
            </Button>
          </CardFooter>
        </Card>
      )
  }
}
