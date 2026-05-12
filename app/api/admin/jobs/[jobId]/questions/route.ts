import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ jobId: string }> }
) {
  const { jobId } = await params;
  console.log("PUT /api/admin/jobs/[jobId]/questions — upserting questions for job:", jobId);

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
  const questions: { order_index: number; prompt_text: string }[] = body.questions;

  if (!Array.isArray(questions) || questions.length === 0) {
    return NextResponse.json({ error: "questions array required" }, { status: 400 });
  }

  const { error: deleteError } = await supabase
    .from("job_questions")
    .delete()
    .eq("job_id", jobId);

  if (deleteError) {
    console.error("PUT /api/admin/jobs/[jobId]/questions — delete error:", deleteError.message);
    return NextResponse.json({ error: deleteError.message }, { status: 500 });
  }

  const { data: inserted, error: insertError } = await supabase
    .from("job_questions")
    .insert(
      questions.map((q) => ({
        job_id: jobId,
        order_index: q.order_index,
        prompt_text: q.prompt_text,
      }))
    )
    .select()
    .order("order_index");

  if (insertError) {
    console.error("PUT /api/admin/jobs/[jobId]/questions — insert error:", insertError.message);
    return NextResponse.json({ error: insertError.message }, { status: 500 });
  }

  console.log("PUT /api/admin/jobs/[jobId]/questions — upserted", inserted.length, "questions");
  return NextResponse.json({ questions: inserted });
}
