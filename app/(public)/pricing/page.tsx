import { PLANS } from "@/lib/constants";
import { PricingCard } from "@/components/pricing/pricing-card";
import { PricingFaq } from "@/components/pricing/pricing-faq";
import { CheckoutButton } from "./CheckoutButton";

const plans = [
  {
    ...PLANS.free,
    description: "Perfect for trying out EasyHire.",
    ctaLabel: "Get started free",
    ctaHref: "/signup",
  },
  {
    ...PLANS.pro,
    description: "Best for growing teams.",
    highlighted: true,
  },
  {
    ...PLANS.enterprise,
    description: "For organizations that need more.",
    ctaLabel: "Contact sales",
    ctaHref: "/contact",
  },
];

export default function PricingPage() {
  return (
    <>
      <section className="border-b py-24">
        <div className="mx-auto max-w-5xl px-6">
          <div className="mx-auto max-w-2xl text-center">
            <h1 className="text-5xl font-bold text-neutral-900">Simple, transparent pricing</h1>
            <p className="mt-6 text-lg text-neutral-500">
              Start free, upgrade when you grow. No hidden fees, no surprises.
            </p>
          </div>
          <div className="mt-16 grid gap-6 md:grid-cols-3">
            {plans.map((plan) => {
              if ("highlighted" in plan && plan.name === "Pro") {
                return (
                  <div
                    key="Pro"
                    className="relative flex flex-col rounded-lg border border-neutral-900 bg-white p-6"
                  >
                    <div className="absolute -top-3 left-6 rounded-full bg-neutral-900 px-3 py-0.5 text-xs font-medium text-white">
                      Most popular
                    </div>
                    <div>
                      <h3 className="text-base font-medium text-neutral-900">Pro</h3>
                      <p className="mt-1 text-sm text-neutral-500">{plan.description}</p>
                      <div className="mt-4 flex items-baseline gap-1">
                        <span className="text-4xl font-bold text-neutral-900">${plan.price}</span>
                        <span className="text-sm text-neutral-500">/{plan.interval}</span>
                      </div>
                    </div>
                    <ul className="mt-6 flex-1 space-y-2">
                      {plan.features.map((feature: string) => (
                        <li key={feature} className="flex items-start gap-2 text-sm text-neutral-600">
                          <svg className="mt-0.5 h-4 w-4 shrink-0 text-neutral-900" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                          </svg>
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-6">
                      <CheckoutButton label="Start 14-day trial" />
                    </div>
                  </div>
                );
              }
              return <PricingCard key={plan.name} {...plan} />;
            })}
          </div>
          <p className="mt-10 text-center text-sm text-neutral-500">
            All plans include a 14-day free trial of Pro features. No credit card required.
          </p>
        </div>
      </section>
      <PricingFaq />
    </>
  );
}
