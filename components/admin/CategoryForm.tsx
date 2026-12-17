"use client";
import { useActionState } from "react";
import { saveCategory } from "@/lib/actions/admin";
import { Field, FormMessage, SubmitButton } from "@/components/ui/Form";

export function CategoryForm({ icons }: { icons: string[] }) {
  const [state, action] = useActionState(saveCategory, null);
  return (
    <form action={action} className="card grid gap-4 p-6 sm:grid-cols-2" noValidate>
      <p className="text-[14px] text-mist sm:col-span-2">Add a category, or enter an existing slug to update it.</p>
      <Field name="name" label="Name" state={state} required />
      <Field name="slug" label="Slug" state={state} required placeholder="e.g. beauty" />
      <Field name="description" label="Short description" state={state} className="sm:col-span-2" />
      <Field name="icon" label="Icon" state={state}>
        <select id="f-icon" name="icon" className="input" defaultValue="store">{icons.map((i) => <option key={i}>{i}</option>)}</select>
      </Field>
      <Field name="sort" label="Order" state={state} type="number" min={0} defaultValue={10} />
      <label className="flex items-center gap-2 text-[14px]"><input type="checkbox" name="active" defaultChecked className="size-4 accent-[#e8b65c]" /> Active</label>
      <div className="sm:col-span-2"><FormMessage state={state} /></div>
      <SubmitButton pendingText="Saving…" className="btn-gold justify-self-start">Save category</SubmitButton>
    </form>
  );
}
