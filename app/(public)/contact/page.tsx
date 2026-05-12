"use client";

import { useState, FormEvent } from "react";

export default function ContactPage() {
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("submitting");

    const form = new FormData(e.currentTarget);

    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        email: form.get("email"),
        company: form.get("company"),
        subject: form.get("subject"),
        message: form.get("message"),
      }),
    });

    if (res.ok) {
      setStatus("success");
    } else {
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <div className="flex min-h-[60vh] items-center justify-center py-24">
        <div className="text-center">
          <h2 className="text-2xl font-bold tracking-tight text-neutral-900">Message sent</h2>
          <p className="mt-2 text-neutral-500">We will get back to you within 24 hours.</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <section className="border-b py-24">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <h1 className="text-5xl font-bold tracking-tight text-neutral-900">Get in touch</h1>
          <p className="mt-6 text-lg text-neutral-500 max-w-xl mx-auto">
            Have a question, want to talk about Enterprise, or just want to say hi? We are here to help.
          </p>
        </div>
      </section>
      <section className="py-16">
        <div className="mx-auto max-w-5xl px-6">
          <div className="grid gap-12 md:grid-cols-5">
            <div className="md:col-span-3">
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <label htmlFor="name" className="text-sm font-medium text-neutral-700">
                      Full name *
                    </label>
                    <input
                      id="name"
                      name="name"
                      required
                      className="flex h-10 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-neutral-400"
                      placeholder="Jane Smith"
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="email" className="text-sm font-medium text-neutral-700">
                      Email *
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      className="flex h-10 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-neutral-400"
                      placeholder="jane@example.com"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label htmlFor="company" className="text-sm font-medium text-neutral-700">
                    Company
                  </label>
                  <input
                    id="company"
                    name="company"
                    className="flex h-10 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-neutral-400"
                    placeholder="Acme Inc."
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="message" className="text-sm font-medium text-neutral-700">
                    Message *
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    required
                    rows={5}
                    className="flex w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-neutral-400 resize-y"
                    placeholder="Tell us more about what you need..."
                  />
                </div>
                <button
                  type="submit"
                  disabled={status === "submitting"}
                  className="inline-flex h-10 w-full items-center justify-center rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-neutral-800 disabled:opacity-50"
                >
                  {status === "submitting" ? "Sending..." : "Send message"}
                </button>
                {status === "error" && (
                  <p className="text-sm text-red-600 text-center">
                    Something went wrong. Please try again.
                  </p>
                )}
              </form>
            </div>
            <div className="md:col-span-2 space-y-6">
              <div>
                <p className="text-sm font-medium text-neutral-900">Email</p>
                <p className="mt-1 text-sm text-neutral-500">hello@easyhire.com</p>
              </div>
              <div>
                <p className="text-sm font-medium text-neutral-900">Response time</p>
                <p className="mt-1 text-sm text-neutral-500">Within 24 hours on weekdays</p>
              </div>
              <div className="border-t pt-6">
                <p className="text-sm font-medium text-neutral-900">Enterprise sales</p>
                <p className="mt-1 text-sm text-neutral-500">
                  For custom pricing, SSO, white-label, or dedicated support, reach out to our sales team.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}