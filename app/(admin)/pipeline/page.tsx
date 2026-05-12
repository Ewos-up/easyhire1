import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const dynamic = "force-dynamic";

type Job = { id: string; title: string; is_active: boolean };

export default async function PipelinePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: jobs } = await supabase
    .from("jobs")
    .select("id, title, is_active")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Pipeline</h1>
        <p className="text-muted-foreground">
          Drag and drop candidates through your review stages.
        </p>
      </div>

      {jobs && jobs.length > 0 ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {jobs.map((job: Job) => (
            <Link
              key={job.id}
              href={`/pipeline/${job.id}`}
              className="group flex items-center justify-between rounded-lg border bg-white p-4 transition-all hover:border-neutral-300"
            >
              <div>
                <p className="font-medium">{job.title}</p>
                <p className="text-sm text-muted-foreground">
                  {job.is_active ? "Active" : "Inactive"}
                </p>
              </div>
              <ArrowRight className="h-4 w-4 text-neutral-400 opacity-0 transition-opacity group-hover:opacity-100" />
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-lg border bg-white p-12 text-center">
          <p className="text-sm text-neutral-500">
            No jobs yet. Create a job to see its pipeline here.
          </p>
        </div>
      )}
    </div>
  );
}