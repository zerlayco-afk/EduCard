"use client";
import Link from "next/link";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main" className="container-x grid min-h-[70vh] place-items-center py-20 text-center">
      <div>
        <h1 className="font-display text-3xl font-bold">Something went wrong</h1>
        <p className="mt-3 text-mist">Please try again. If it keeps happening, contact us.</p>
        <div className="mt-8 flex justify-center gap-3">
          <button onClick={reset} className="btn-gold">Try again</button>
          <Link href="/" className="btn-ghost">Go home</Link>
        </div>
      </div>
    </main>
  );
}
