const stats = [
  { value: "500+", label: "Companies trust us" },
  { value: "50k+", label: "Interviews completed" },
  { value: "85%", label: "Faster screening" },
  { value: "4.8/5", label: "Average rating" },
];

export function Stats() {
  return (
    <section className="border-t py-20">
      <div className="mx-auto max-w-5xl px-6">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="text-4xl font-bold text-neutral-900">{stat.value}</p>
              <p className="mt-2 text-sm text-neutral-500">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}