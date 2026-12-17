import "server-only";
import { unstable_rethrow } from "next/navigation";
import { ZodError } from "zod";
import { ActionError } from "@/lib/server/auth";

export type FormState = { ok: boolean; message?: string; fieldErrors?: Record<string, string>; data?: Record<string, unknown> } | null;

/** Wraps a form action: maps known errors to friendly messages and never leaks internals. */
export async function act(fn: () => Promise<FormState>): Promise<FormState> {
  try {
    return await fn();
  } catch (e) {
    unstable_rethrow(e); // let redirect()/notFound() through
    if (e instanceof ActionError) return { ok: false, message: e.message };
    if (e instanceof ZodError) {
      const fieldErrors: Record<string, string> = {};
      for (const i of e.issues) {
        const k = String(i.path[0] ?? "form");
        fieldErrors[k] ??= i.message;
      }
      return { ok: false, message: "Please check the highlighted fields.", fieldErrors };
    }
    if ((e as { code?: string }).code === "23505") return { ok: false, message: "That already exists." };
    if (!process.env.DATABASE_URL) return { ok: false, message: "This feature needs the database to be connected (DATABASE_URL). See README." };
    console.error("[action]", e);
    return { ok: false, message: "Something went wrong on our side. Please try again." };
  }
}

export const formObject = (fd: FormData) => Object.fromEntries([...fd.entries()].filter(([, v]) => typeof v === "string")) as Record<string, string>;
