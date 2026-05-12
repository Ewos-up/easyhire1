import { Monitor, Link2, Columns3, Eye } from "lucide-react";

const features = [
  {
    icon: Monitor,
    title: "Browser-based recording",
    description:
      "Candidates record right in their browser. No software to install, no accounts to create.",
  },
  {
    icon: Link2,
    title: "Unique invite links",
    description:
      "Generate a personalized link for each candidate. Share via email and track responses in real time.",
  },
  {
    icon: Columns3,
    title: "Kanban pipeline",
    description:
      "Drag submissions through custom stages. Screen, review, shortlist, and hire in one place.",
  },
  {
    icon: Eye,
    title: "Review at scale",
    description:
      "Watch answers side-by-side, leave feedback, and compare candidates without scheduling a call.",
  },
];

export function Features() {
  return (
    <section className="border-b py-24">
      <div className="mx-auto max-w-5xl px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold text-neutral-900">Everything you need to hire faster</h2>
          <p className="mt-4 text-neutral-500">
            Replace back-and-forth scheduling with async video. Review when you want, where you want.
          </p>
        </div>
        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <div key={feature.title} className="p-6">
                <Icon className="h-6 w-6 text-neutral-400" />
                <h3 className="mt-4 font-medium text-neutral-900">{feature.title}</h3>
                <p className="mt-2 text-sm text-neutral-500 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}