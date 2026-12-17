"use client";
import { useState, useTransition } from "react";
import { CircleCheck, CircleX, LoaderCircle } from "lucide-react";
import { simulatePayment } from "@/lib/actions/sandbox";

export function SandboxButtons({ orderId }: { orderId: string }) {
  const [pending, start] = useTransition();
  const [err, setErr] = useState("");
  const run = (o: "success" | "declined") =>
    start(async () => {
      try {
        await simulatePayment(orderId, o);
      } catch (e) {
        if ((e as { digest?: string }).digest?.startsWith("NEXT_REDIRECT")) throw e;
        setErr((e as Error).message || "Something went wrong.");
      }
    });
  return (
    <div className="mt-6 space-y-3">
      <button className="btn-gold w-full" disabled={pending} onClick={() => run("success")}>
        {pending ? <LoaderCircle className="size-4 animate-spin" /> : <CircleCheck className="size-4" />} Simulate successful payment
      </button>
      <button className="btn-danger w-full" disabled={pending} onClick={() => run("declined")}>
        <CircleX className="size-4" /> Simulate declined card
      </button>
      {err && <p role="alert" className="text-[13px] text-danger">{err}</p>}
    </div>
  );
}
