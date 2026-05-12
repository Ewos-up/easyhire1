import { FileText, Video, Eye } from "lucide-react";

const steps = [
  {
    number: "01",
    title: "Post a job and add questions",
    description:
      "Create a job, write your interview questions, set a time limit per answer, and share a unique link with each candidate.",
  },
  {
    number: "02",
    title: "Candidates record their answers",
    description:
      "They open the link in their browser and record their responses. No account, no app, no login required.",
  },
  {
    number: "03",
    title: "Review and move through your pipeline",
    description:
      "Watch submissions, leave notes, and drag candidates through your pipeline stages.",
  },
];

export function HowItWorks() {
  return (
    <section className="border-b py-24">
      <div className="mx-auto max-w-5xl px-6">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-neutral-900">How it works</h2>
          <p className="mt-4 text-neutral-500">Three steps from posting a job to making a hire.</p>
        </div>
        <div className="mt-16 grid gap-8 md:grid-cols-3">
          {steps.map((step) => (
            <div key={step.number} className="p-6">
              <span className="text-sm font-medium text-neutral-400">{step.number}</span>
              <h3 className="mt-2 font-medium text-neutral-900">{step.title}</h3>
              <p className="mt-3 text-sm text-neutral-500 leading-relaxed">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}