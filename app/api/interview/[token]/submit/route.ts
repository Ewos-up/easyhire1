import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;
  console.log("POST /api/interview/[token]/submit — submitting answer");

  const supabase = createAdminClient();

  const { data: candidate } = await supabase
    .from("candidates")
    .select("id, completed_at")
    .eq("invite_token", token)
    .single();

  if (!candidate || candidate.completed_at) {
    return NextResponse.json(
      { error: "Invalid or expired invitation." },
      { status: 404 }
    );
  }

  const body = await request.json();
  const { job_question_id, video_path, video_url, duration_seconds, do_overs_used } = body;

  const { data, error } = await supabase
    .from("candidate_answers")
    .upsert(
      {
        candidate_id: candidate.id,
        job_question_id,
        video_path,
        video_url,
        duration_seconds,
        do_overs_used: do_overs_used || 0,
      },
      { onConflict: "candidate_id, job_question_id" }
    )
    .select()
    .single();

  if (error) {
    console.error(
      "POST /api/interview/[token]/submit — error:",
      error.message
    );
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  console.log("POST /api/interview/[token]/submit — answer saved:", data.id);
  return NextResponse.json({ answer: data });
}
