import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { JobDetailClient } from "./job-detail-client";

export const dynamic = "force-dynamic";

export default async function JobDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const admin = createAdminClient();

  const { data: job } = await admin
    .from("jobs")
    .select("*")
    .eq("id", id)
    .single();

  if (!job || job.owner_id !== user.id) notFound();

  const { data: questions } = await admin
    .from("job_questions")
    .select("*")
    .eq("job_id", id)
    .order("order_index");

  const { data: candidates } = await admin
    .from("candidates")
    .select("*")
    .eq("job_id", id)
    .order("created_at", { ascending: false });

  return (
    <JobDetailClient
      job={job}
      questions={questions || []}
      candidates={candidates || []}
    />
  );
}
