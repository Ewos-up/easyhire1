import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;
  console.log("POST /api/interview/[token]/upload-intent — generating URL");

  const supabase = createAdminClient();

  const { data: candidate } = await supabase
    .from("candidates")
    .select("id, job_id, completed_at")
    .eq("invite_token", token)
    .single();

  if (!candidate || candidate.completed_at) {
    return NextResponse.json(
      { error: "Invalid or expired invitation." },
      { status: 404 }
    );
  }

  const body = await request.json();
  const { order_index } = body;

  const filePath = `jobs/${candidate.job_id}/candidates/${candidate.id}/q${order_index}.webm`;

  const { data, error } = await supabase.storage
    .from("interviews")
    .createSignedUploadUrl(filePath);

  if (error) {
    console.error(
      "POST /api/interview/[token]/upload-intent — error:",
      error.message
    );
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  console.log(
    "POST /api/interview/[token]/upload-intent — URL generated for",
    filePath
  );
  return NextResponse.json({ url: data.signedUrl, path: filePath });
}
