import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { KanbanBoard } from "@/components/kanban/KanbanBoard";

export const dynamic = "force-dynamic";

export default async function PipelinePage({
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
    .select("id, title, owner_id")
    .eq("id", id)
    .single();

  if (!job || job.owner_id !== user.id) notFound();

  const { data: candidates } = await admin
    .from("candidates")
    .select("*")
    .eq("job_id", id)
    .order("created_at", { ascending: false });

  return (
    <div className="h-full">
      <KanbanBoard job={job} candidates={candidates || []} />
    </div>
  );
}
