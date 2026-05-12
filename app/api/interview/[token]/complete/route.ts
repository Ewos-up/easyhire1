import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;
  console.log("POST /api/interview/[token]/complete — completing interview");

  const supabase = createAdminClient();

  const { data: candidate } = await supabase
    .from("candidates")
    .select("id, job_id, completed_at")
    .eq("invite_token", token)
    .single();

  if (!candidate || candidate.completed_at) {
    return NextResponse.json(
      { error: "Invalid or already completed." },
      { status: 404 }
    );
  }

  const { count: answerCount } = await supabase
    .from("candidate_answers")
    .select("*", { count: "exact", head: true })
    .eq("candidate_id", candidate.id);

  const { count: questionCount } = await supabase
    .from("job_questions")
    .select("*", { count: "exact", head: true })
    .eq("job_id", candidate.job_id);

  if (
    !answerCount ||
    !questionCount ||
    answerCount < questionCount
  ) {
    console.log(
      "POST /api/interview/[token]/complete — not all answers submitted"
    );
    return NextResponse.json(
      { error: "Not all questions have been answered." },
      { status: 400 }
    );
  }

  const { error } = await supabase
    .from("candidates")
    .update({ completed_at: new Date().toISOString() })
    .eq("id", candidate.id);

  if (error) {
    console.error(
      "POST /api/interview/[token]/complete — error:",
      error.message
    );
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  console.log("POST /api/interview/[token]/complete — interview completed");
  return NextResponse.json({ success: true });
}
