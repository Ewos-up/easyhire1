import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;
  console.log("GET /api/interview/[token] — looking up token:", token);

  const supabase = createAdminClient();

  const { data: candidate, error } = await supabase
    .from("candidates")
    .select(
      "id, job_id, full_name, completed_at, jobs(title, prep_time_seconds, max_do_overs, max_answer_seconds)"
    )
    .eq("invite_token", token)
    .single();

  if (error || !candidate) {
    console.log("GET /api/interview/[token] — invalid token");
    return NextResponse.json(
      { error: "Invalid or expired invitation link." },
      { status: 404 }
    );
  }

  if (candidate.completed_at) {
    console.log("GET /api/interview/[token] — already completed");
    return NextResponse.json(
      { error: "This interview has already been completed." },
      { status: 400 }
    );
  }

  const { data: questions } = await supabase
    .from("job_questions")
    .select("id, order_index, prompt_text")
    .eq("job_id", candidate.job_id)
    .order("order_index");

  console.log(
    "GET /api/interview/[token] — found candidate, returning",
    questions?.length || 0,
    "questions"
  );

  const job = candidate.jobs as unknown as {
    title: string;
    prep_time_seconds: number;
    max_do_overs: number;
    max_answer_seconds: number;
  };

  return NextResponse.json({
    candidate: { id: candidate.id, full_name: candidate.full_name },
    job: {
      title: job.title,
      prep_time_seconds: job.prep_time_seconds,
      max_do_overs: job.max_do_overs,
      max_answer_seconds: job.max_answer_seconds,
    },
    questions: questions || [],
  });
}
