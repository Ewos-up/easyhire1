"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const faqs = [
  {
    q: "Can I switch plans at any time?",
    a: "Yes. You can upgrade or downgrade at any time. If you upgrade, you will be charged the prorated difference. If you downgrade, the new rate applies at the start of your next billing cycle.",
  },
  {
    q: "Is there a free trial for the Pro plan?",
    a: "Yes. Every new account gets a 14-day free trial of Pro with no credit card required. After the trial, you will be automatically switched to the Free plan unless you choose to subscribe.",
  },
  {
    q: "What happens if I exceed my plan limits?",
    a: "We will notify you when you are approaching your limits. You can upgrade to a higher plan at any time, or we can discuss a custom Enterprise plan if you need more capacity.",
  },
  {
    q: "How does video storage work?",
    a: "All videos are stored securely in Supabase Storage. Your plan determines how much storage you get. Old submissions can be archived or deleted to free up space. Enterprise plans get custom storage limits.",
  },
  {
    q: "Can candidates really record without an account?",
    a: "Yes. Each candidate receives a unique link. They open it in their browser, grant camera and microphone access, and record. No sign-up, no app, no password to remember.",
  },
  {
    q: "Do you offer discounts for non-profits?",
    a: "Yes. We offer a 50% discount for verified non-profit organizations. Contact our sales team for details.",
  },
];

export function PricingFaq() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section className="border-t py-20">
      <div className="mx-auto max-w-3xl px-4">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-neutral-900">Frequently asked questions</h2>
        </div>
        <div className="mt-12 space-y-1">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div key={index} className="rounded-lg border">
                <button
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  className="flex w-full items-center justify-between px-5 py-4 text-left"
                >
                  <span className="text-sm font-medium text-neutral-900">{faq.q}</span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 text-neutral-400 transition-transform duration-200",
                      isOpen && "rotate-180"
                    )}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4">
                    <p className="text-sm text-neutral-500 leading-relaxed">{faq.a}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}