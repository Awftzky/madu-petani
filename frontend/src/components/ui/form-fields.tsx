import type { ComponentProps } from "react";

const controlClass =
  "w-full min-w-0 rounded-lg border border-brand-border bg-brand-white px-3 text-brand-ink shadow-sm outline-none focus-visible:border-brand-forest focus-visible:ring-2 focus-visible:ring-brand-forest aria-invalid:border-red-600";

export function FieldGroup(props: ComponentProps<"div">) {
  return <div {...props} data-slot="field-group" className="grid gap-5" />;
}

export function Field(props: ComponentProps<"div">) {
  return <div {...props} data-slot="field" className="grid min-w-0 gap-2" />;
}

export function FieldLabel(props: ComponentProps<"label">) {
  return <label {...props} data-slot="field-label" className="font-semibold text-brand-ink" />;
}

export function Input(props: ComponentProps<"input">) {
  return <input {...props} data-slot="input" className={`h-11 ${controlClass}`} />;
}

export function NativeSelect(props: ComponentProps<"select">) {
  return <select {...props} data-slot="native-select" className={`h-11 ${controlClass}`} />;
}

export function Textarea(props: ComponentProps<"textarea">) {
  return <textarea {...props} data-slot="textarea" className={`resize-y py-2.5 ${controlClass}`} />;
}
