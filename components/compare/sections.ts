export type SectionId = "intro" | "actions" | "form" | "choice" | "labels" | "progress" | "card"

export type SystemId = "glaze" | "lime" | "quartz"

export const sections: { id: SectionId; title: string; note: string }[] = [
  { id: "intro", title: "At a glance", note: "What each system is for, and the choices that set it apart." },
  { id: "actions", title: "Buttons", note: "The main action beside a way out, then the other variants." },
  { id: "form", title: "Form controls", note: "A text field, a switch, a checkbox and a slider." },
  { id: "choice", title: "Segmented control and tabs", note: "Switching between views of one thing." },
  { id: "labels", title: "Badges, status and avatars", note: "How each system labels things and says how work stands." },
  { id: "progress", title: "Progress", note: "How far a task or goal has come." },
  { id: "card", title: "Card", note: "One thing to act on, with its actions in the footer." },
]

export const systems: { id: SystemId; name: string }[] = [
  { id: "glaze", name: "Glaze" },
  { id: "lime", name: "Lime" },
  { id: "quartz", name: "Quartz" },
]
