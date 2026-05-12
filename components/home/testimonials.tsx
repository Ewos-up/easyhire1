import { Quote } from "lucide-react";

const testimonials = [
  {
    quote:
      "EasyHire cut our screening time in half. We used to spend weeks scheduling phone screens, now we review videos in a single afternoon.",
    author: "Sarah Chen",
    role: "Head of Talent",
    company: "Pulse",
  },
  {
    quote:
      "The candidate experience is incredible. No downloads, no accounts — they just click the link and record. Our completion rate is over 90%.",
    author: "Marcus Rivera",
    role: "VP Engineering",
    company: "Stackline",
  },
  {
    quote:
      "We run 200+ roles at any given time. EasyHire scales with us. The pipeline view alone saves my team hours every week.",
    author: "Emily Torres",
    role: "Director of Recruiting",
    company: "Nexus",
  },
];

export function Testimonials() {
  return (
    <section className="border-b py-24">
      <div className="mx-auto max-w-5xl px-6">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-neutral-900">Loved by hiring teams</h2>
          <p className="mt-4 text-neutral-500">
            See what companies say about switching to async video interviews.
          </p>
        </div>
        <div className="mt-16 grid gap-6 md:grid-cols-3">
          {testimonials.map((t) => (
            <div
              key={t.author}
              className="rounded-lg border bg-white p-6"
            >
              <Quote className="h-5 w-5 text-neutral-300" />
              <p className="mt-4 text-sm text-neutral-600 leading-relaxed">
                &ldquo;{t.quote}&rdquo;
              </p>
              <div className="mt-6 border-t pt-4">
                <p className="text-sm font-medium text-neutral-900">{t.author}</p>
                <p className="text-xs text-neutral-500">{t.role}, {t.company}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}