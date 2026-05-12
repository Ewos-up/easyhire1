import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ jobId: string }> }
) {
  const { jobId } = await params;
  console.log("DELETE /api/admin/jobs/[jobId] — deleting:", jobId);

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: job } = await supabase
    .from("jobs")
    .select("owner_id")
    .eq("id", jobId)
    .single();

  if (!job || job.owner_id !== user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await supabase.from("candidates").delete().eq("job_id", jobId);

  const { error } = await supabase.from("jobs").delete().eq("id", jobId);

  if (error) {
    console.error("DELETE /api/admin/jobs/[jobId] — error:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  console.log("DELETE /api/admin/jobs/[jobId] — deleted:", jobId);
  return NextResponse.json({ success: true });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ jobId: string }> }
) {
  const { jobId } = await params;
  console.log("PATCH /api/admin/jobs/[jobId] — updating job:", jobId);

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: job } = await supabase
    .from("jobs")
    .select("owner_id")
    .eq("id", jobId)
    .single();

  if (!job || job.owner_id !== user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const body = await request.json();
  const updates: Record<string, unknown> = {};
  if (body.title !== undefined) updates.title = body.title;
  if (body.description !== undefined) updates.description = body.description;
  if (body.prep_time_seconds !== undefined) updates.prep_time_seconds = body.prep_time_seconds;
  if (body.max_do_overs !== undefined) updates.max_do_overs = body.max_do_overs;
  if (body.max_answer_seconds !== undefined) updates.max_answer_seconds = body.max_answer_seconds;
  if (body.is_active !== undefined) updates.is_active = body.is_active;
  updates.updated_at = new Date().toISOString();

  const { data: updated, error } = await supabase
    .from("jobs")
    .update(updates)
    .eq("id", jobId)
    .select()
    .single();

  if (error) {
    console.error("PATCH /api/admin/jobs/[jobId] — error:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  console.log("PATCH /api/admin/jobs/[jobId] — updated:", jobId);
  return NextResponse.json({ job: updated });
}
