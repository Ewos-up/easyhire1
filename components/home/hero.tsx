import Link from "next/link";

export function Hero() {
  return (
    <section className="border-b">
      <div className="mx-auto max-w-3xl px-4 py-32 text-center">
        <h1 className="text-5xl font-bold tracking-tight text-neutral-900 sm:text-6xl">
          Hire smarter with async video interviews
        </h1>
        <p className="mt-6 text-lg text-neutral-500 leading-relaxed">
          Post a job, send a link, review candidates on your own time. No scheduling, no
          software, no friction.
        </p>
        <div className="mt-10 flex items-center justify-center gap-4">
          <Link
            href="/signup"
            className="inline-flex h-11 items-center justify-center rounded-md bg-neutral-900 px-6 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
          >
            Get started free
          </Link>
          <Link
            href="/pricing"
            className="inline-flex h-11 items-center justify-center rounded-md border border-neutral-200 px-6 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50"
          >
            View pricing
          </Link>
        </div>
        <div className="mt-16 flex items-center justify-center gap-8 text-sm text-neutral-400">
          <span><strong className="text-neutral-700">5k+</strong> candidates</span>
          <span className="h-4 w-px bg-neutral-200" />
          <span><strong className="text-neutral-700">85%</strong> faster screening</span>
          <span className="h-4 w-px bg-neutral-200" />
          <span><strong className="text-neutral-700">4.8/5</strong> rating</span>
        </div>
      </div>
    </section>
  );
}