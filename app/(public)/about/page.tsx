import { BarChart3, Users, Shield } from "lucide-react";

const values = [
  {
    title: "Speed matters",
    description:
      "Hiring should not take weeks. We build tools that help teams move faster without sacrificing quality.",
  },
  {
    title: "Candidate-first",
    description:
      "A great candidate experience is good for everyone. No friction, no barriers, no unnecessary steps.",
  },
  {
    title: "Privacy by design",
    description:
      "We never compromise on data security. Video storage, access controls, and compliance are built into the core.",
  },
];

const stats = [
  { value: "2024", label: "Founded" },
  { value: "12", label: "Team members" },
  { value: "500+", label: "Companies" },
  { value: "50k+", label: "Interviews" },
];

export default function AboutPage() {
  return (
    <>
      <section className="border-b py-24">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <h1 className="text-5xl font-bold tracking-tight text-neutral-900">
            We make hiring
            <br />
            <span className="text-neutral-400">asynchronous by default.</span>
          </h1>
          <p className="mt-6 text-lg text-neutral-500 leading-relaxed max-w-xl mx-auto">
            EasyHire was built to solve a simple problem: hiring takes too long.
            Scheduling interviews, juggling calendars, and sitting through calls
            that could have been async.
          </p>
        </div>
      </section>
      <section className="border-b py-20">
        <div className="mx-auto max-w-5xl px-6">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-4xl font-bold text-neutral-900">{stat.value}</p>
                <p className="mt-1 text-sm text-neutral-500">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="border-b py-24">
        <div className="mx-auto max-w-5xl px-6">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-neutral-900">Our values</h2>
            <p className="mt-4 text-neutral-500">The principles that guide every decision we make.</p>
          </div>
          <div className="mt-16 grid gap-8 md:grid-cols-3">
            {values.map((value) => (
              <div key={value.title} className="p-6">
                <h3 className="text-base font-medium text-neutral-900">{value.title}</h3>
                <p className="mt-3 text-sm text-neutral-500 leading-relaxed">
                  {value.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}