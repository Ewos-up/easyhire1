import Link from "next/link";

export function CtaSection() {
  return (
    <section className="bg-neutral-900 py-24">
      <div className="mx-auto max-w-3xl px-4 text-center">
        <h2 className="text-3xl font-bold text-white">Ready to simplify your hiring?</h2>
        <p className="mt-4 text-neutral-400">
          Get started for free. No credit card required.
        </p>
        <div className="mt-8 flex items-center justify-center gap-4">
          <Link
            href="/signup"
            className="inline-flex h-11 items-center justify-center rounded-md bg-white px-6 text-sm font-medium text-neutral-900 transition-colors hover:bg-neutral-100"
          >
            Get started free
          </Link>
          <Link
            href="/contact"
            className="inline-flex h-11 items-center justify-center rounded-md border border-neutral-700 px-6 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
          >
            Talk to sales
          </Link>
        </div>
      </div>
    </section>
  );
}