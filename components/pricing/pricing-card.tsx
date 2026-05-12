import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";
import Link from "next/link";

interface PricingCardProps {
  name: string;
  price: number | null;
  interval: string;
  description: string;
  features: readonly string[];
  highlighted?: boolean;
  ctaLabel: string;
  ctaHref: string;
}

export function PricingCard({
  name,
  price,
  interval,
  description,
  features,
  highlighted,
  ctaLabel,
  ctaHref,
}: PricingCardProps) {
  return (
    <div
      className={cn(
        "relative flex flex-col rounded-lg border bg-white p-6",
        highlighted && "border-neutral-900"
      )}
    >
      {highlighted && (
        <div className="absolute -top-3 left-6 rounded-full bg-neutral-900 px-3 py-0.5 text-xs font-medium text-white">
          Most popular
        </div>
      )}
      <div>
        <h3 className="text-base font-medium text-neutral-900">{name}</h3>
        <p className="mt-1 text-sm text-neutral-500">{description}</p>
        <div className="mt-4 flex items-baseline gap-1">
          {price !== null ? (
            <>
              <span className="text-4xl font-bold text-neutral-900">${price}</span>
              <span className="text-sm text-neutral-500">/{interval}</span>
            </>
          ) : (
            <span className="text-4xl font-bold text-neutral-900">Custom</span>
          )}
        </div>
      </div>
      <ul className="mt-6 flex-1 space-y-2">
        {features.map((feature) => (
          <li key={feature} className="flex items-start gap-2 text-sm text-neutral-600">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-neutral-900" />
            <span>{feature}</span>
          </li>
        ))}
      </ul>
      <Link href={ctaHref} className="mt-6 block">
        <Button
          variant={highlighted ? "default" : "outline"}
          className={cn(
            "w-full",
            highlighted && "bg-neutral-900 text-white hover:bg-neutral-800"
          )}
        >
          {ctaLabel}
        </Button>
      </Link>
    </div>
  );
}