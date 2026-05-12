import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ candidateId: string }> }
) {
  const { candidateId } = await params;
  console.log("GET /api/admin/candidates/[candidateId] — fetching:", candidateId);

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: candidate, error: candidateError } = await supabase
    .from("candidates")
    .select("*, jobs!inner(owner_id, title)")
    .eq("id", candidateId)
    .single();

  if (candidateError || !candidate) {
    console.error("GET /api/admin/candidates/[candidateId] — not found");
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (candidate.jobs.owner_id !== user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const { data: answers, error: answersError } = await supabase
    .from("candidate_answers")
    .select("*, job_questions(prompt_text, order_index)")
    .eq("candidate_id", candidateId)
    .order("submitted_at");

  if (answersError) {
    console.error("GET /api/admin/candidates/[candidateId] — answers error:", answersError.message);
    return NextResponse.json({ error: answersError.message }, { status: 500 });
  }

  const adminClient = createAdminClient();
  const answersWithSignedUrls = await Promise.all(
    (answers || []).map(async (answer) => {
      const { data: signedData } = await adminClient.storage
        .from("interviews")
        .createSignedUrl(answer.video_path, 3600);

      return {
        ...answer,
        signed_url: signedData?.signedUrl || answer.video_url,
      };
    })
  );

  console.log(
    "GET /api/admin/candidates/[candidateId] — returning with",
    answersWithSignedUrls.length,
    "answers"
  );
  return NextResponse.json({ candidate, answers: answersWithSignedUrls });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ candidateId: string }> }
) {
  const { candidateId } = await params;
  console.log("PATCH /api/admin/candidates/[candidateId] — updating:", candidateId);

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: candidate } = await supabase
    .from("candidates")
    .select("job_id")
    .eq("id", candidateId)
    .single();

  if (!candidate) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const { data: job } = await supabase
    .from("jobs")
    .select("owner_id")
    .eq("id", candidate.job_id)
    .single();

  if (!job || job.owner_id !== user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const body = await request.json();
  const updates: Record<string, string> = {};
  if (body.status) updates.status = body.status;
  if (body.notes !== undefined) updates.notes = body.notes;

  const { data: updated, error } = await supabase
    .from("candidates")
    .update(updates)
    .eq("id", candidateId)
    .select()
    .single();

  if (error) {
    console.error("PATCH /api/admin/candidates/[candidateId] — error:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (body.status === "Approved") {
    await supabase
      .from("jobs")
      .update({ is_active: false, updated_at: new Date().toISOString() })
      .eq("id", candidate.job_id);
  }

  console.log("PATCH /api/admin/candidates/[candidateId] — updated");
  return NextResponse.json({ candidate: updated });
}
