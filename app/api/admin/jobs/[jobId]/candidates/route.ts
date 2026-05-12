import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ jobId: string }> }
) {
  const { jobId } = await params;
  console.log("GET /api/admin/jobs/[jobId]/candidates — listing for job:", jobId);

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

  const { data: candidates, error } = await supabase
    .from("candidates")
    .select("*")
    .eq("job_id", jobId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("GET /api/admin/jobs/[jobId]/candidates — error:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  console.log("GET /api/admin/jobs/[jobId]/candidates — returning", candidates.length);
  return NextResponse.json({ candidates });
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ jobId: string }> }
) {
  const { jobId } = await params;
  console.log("POST /api/admin/jobs/[jobId]/candidates — creating for job:", jobId);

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

  const { data: candidate, error } = await supabase
    .from("candidates")
    .insert({
      job_id: jobId,
      full_name: body.full_name || "",
      email: body.email || "",
    })
    .select()
    .single();

  if (error) {
    console.error("POST /api/admin/jobs/[jobId]/candidates — error:", error.message);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  console.log("POST /api/admin/jobs/[jobId]/candidates — created:", candidate.id);
  return NextResponse.json({ candidate });
}
