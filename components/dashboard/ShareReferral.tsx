"use client";
import { useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";

export function ShareReferral({ code, link, reward }: { code: string; link: string; reward: number }) {
  const [copied, setCopied] = useState<"" | "code" | "link">("");
  const copy = async (text: string, what: "code" | "link") => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(what);
      setTimeout(() => setCopied(""), 2000);
    } catch {
      window.prompt("Copy this:", text);
    }
  };
  const share = async () => {
    const text = `Save 10–15% at cafés, restaurants, gyms and more with EduCard. Join with my code ${code}:`;
    if (navigator.share) await navigator.share({ title: "EduCard", text, url: link }).catch(() => {});
    else copy(`${text} ${link}`, "link");
  };
  return (
    <div className="grid gap-4 sm:grid-cols-[auto_1fr]">
      <div className="rounded-2xl border border-dashed border-gold/50 bg-navy-950/60 px-6 py-4 text-center">
        <p className="text-[12px] uppercase tracking-[0.16em] text-mist">Your code</p>
        <p className="mt-1 font-mono text-2xl font-bold tracking-[0.12em] text-gold-light">{code}</p>
        <button onClick={() => copy(code, "code")} className="mt-2 inline-flex items-center gap-1.5 text-[13px] text-mist hover:text-white">
          {copied === "code" ? <><Check className="size-3.5 text-success" /> Copied</> : <><Copy className="size-3.5" /> Copy code</>}
        </button>
      </div>
      <div className="flex flex-col justify-center gap-3">
        <label htmlFor="ref-link" className="text-[13px] text-mist">Your invite link. Friends who buy through it earn you {reward} AZN.</label>
        <div className="flex gap-2">
          <input id="ref-link" readOnly value={link} className="input !py-2.5 font-mono !text-[13px]" onFocus={(e) => e.currentTarget.select()} />
          <button onClick={() => copy(link, "link")} className="btn-quiet btn-sm shrink-0" aria-label="Copy invite link">
            {copied === "link" ? <Check className="size-4 text-success" /> : <Copy className="size-4" />}
          </button>
        </div>
        <button onClick={share} className="btn-gold btn-sm self-start"><Share2 className="size-4" /> Share invite</button>
      </div>
    </div>
  );
}
