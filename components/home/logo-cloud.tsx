export function LogoCloud() {
  return (
    <section className="border-b py-12">
      <div className="mx-auto max-w-5xl px-6">
        <p className="text-center text-xs font-medium uppercase tracking-widest text-neutral-400">
          Trusted by innovative teams
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-8">
          {["Pulse", "Stackline", "Nexus", "Fortress", "Canopy", "Tide"].map((name) => (
            <span key={name} className="text-sm font-medium text-neutral-400">
              {name}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}