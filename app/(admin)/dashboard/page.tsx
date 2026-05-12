import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { NewJobButton } from "@/components/jobs/new-job-button";
import { Briefcase, ArrowUpRight } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const [{ data: jobs }, { data: profile }] = await Promise.all([
    supabase
      .from("jobs")
      .select("*")
      .eq("owner_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("profiles")
      .select("subscription_status")
      .eq("id", user.id)
      .single(),
  ]);

  const activeJobs = jobs?.filter((j: { is_active: boolean }) => j.is_active).length || 0;
  const totalJobs = jobs?.length || 0;
  const isPro = profile?.subscription_status === "pro";

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-neutral-900">Jobs</h1>
          <p className="text-sm text-neutral-500 mt-1">
            Manage your job postings and candidates.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {isPro && (
            <span className="text-xs font-medium text-neutral-400">Pro</span>
          )}
          <NewJobButton isPro={isPro} jobCount={totalJobs} />
        </div>
      </div>

      {jobs && jobs.length > 0 ? (
        <div className="space-y-2">
          {jobs.map((job: { id: string; title: string; is_active: boolean; created_at: string }) => (
            <Link
              key={job.id}
              href={`/jobs/${job.id}`}
              className="group flex items-center justify-between rounded-lg border bg-white p-4 transition-all hover:border-neutral-300"
            >
              <div className="flex items-center gap-4">
                <Briefcase className="h-4 w-4 text-neutral-400" />
                <div>
                  <p className="font-medium text-neutral-900">{job.title}</p>
                  <p className="text-sm text-neutral-500">
                    {new Date(job.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    job.is_active
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-neutral-100 text-neutral-500"
                  }`}
                >
                  {job.is_active ? "Active" : "Inactive"}
                </span>
                <ArrowUpRight className="h-4 w-4 text-neutral-400 opacity-0 transition-opacity group-hover:opacity-100" />
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-lg border bg-white p-12 text-center">
          <p className="text-sm text-neutral-500">
            No jobs yet. Create your first job posting to get started.
          </p>
        </div>
      )}
    </div>
  );
}