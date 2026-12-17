import Link from "next/link";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main id="main" className="container-x grid min-h-[60vh] place-items-center py-20 text-center">
        <div>
          <p className="font-display text-7xl font-extrabold text-gold-grad">404</p>
          <h1 className="mt-4 font-display text-3xl font-bold">This page doesn’t exist</h1>
          <p className="mt-3 text-mist">The link may be old, or the partner may no longer be listed.</p>
          <div className="mt-8 flex justify-center gap-3">
            <Link href="/" className="btn-gold">Go home</Link>
            <Link href="/partners" className="btn-ghost">Browse partners</Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
