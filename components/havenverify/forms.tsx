"use client"

import * as React from "react"

import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/lime/ui/field"
import { Input } from "@/components/lime/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/lime/ui/select"
import { Textarea } from "@/components/lime/ui/textarea"

import { Source } from "./ui"

// Labelled fields, so every form in the prototype wires label, hint and error the same way through Lime's Field.

export type Option = { value: string; label: string }

export function TextField({
  label,
  hint,
  error,
  source,
  className,
  ...input
}: React.ComponentProps<typeof Input> & { label: string; hint?: React.ReactNode; error?: string; source?: "renter" | "system" | "landlord" }) {
  return (
    <Field invalid={Boolean(error)} className={className}>
      <div className="flex items-baseline justify-between gap-2">
        <FieldLabel>{label}</FieldLabel>
        {source && <Source from={source} />}
      </div>
      <Input aria-invalid={error ? true : undefined} {...input} />
      {error ? <FieldError match>{error}</FieldError> : hint && <FieldDescription>{hint}</FieldDescription>}
    </Field>
  )
}

export function AreaField({ label, hint, error, className, ...area }: React.ComponentProps<typeof Textarea> & { label: string; hint?: React.ReactNode; error?: string }) {
  return (
    <Field invalid={Boolean(error)} className={className}>
      <FieldLabel>{label}</FieldLabel>
      <Textarea aria-invalid={error ? true : undefined} {...area} />
      {error ? <FieldError match>{error}</FieldError> : hint && <FieldDescription>{hint}</FieldDescription>}
    </Field>
  )
}

export function SelectField({
  label,
  options,
  defaultValue,
  value,
  onValueChange,
  hint,
  placeholder,
  className,
  disabled,
}: {
  label: string
  options: Option[]
  defaultValue?: string
  value?: string
  onValueChange?: (v: string) => void
  hint?: React.ReactNode
  placeholder?: string
  className?: string
  disabled?: boolean
}) {
  return (
    <Field className={className} disabled={disabled}>
      <FieldLabel>{label}</FieldLabel>
      <Select
        items={options}
        defaultValue={defaultValue}
        value={value}
        onValueChange={(v) => onValueChange?.(v as string)}
        disabled={disabled}
      >
        <SelectTrigger className="w-full" placeholder={placeholder} />
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {hint && <FieldDescription>{hint}</FieldDescription>}
    </Field>
  )
}

/** A bare select for a filter bar, named by aria-label instead of a visible label. */
export function FilterSelect({ label, options, defaultValue, onValueChange }: { label: string; options: Option[]; defaultValue?: string; onValueChange?: (v: string) => void }) {
  return (
    <Select items={options} defaultValue={defaultValue} onValueChange={(v) => onValueChange?.(v as string)}>
      <SelectTrigger aria-label={label} />
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
