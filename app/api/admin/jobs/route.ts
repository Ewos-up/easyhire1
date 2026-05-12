import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));

  const admin = createAdminClient();
  console.log("Using admin client to insert job for user:", user.id);

  const { data: job, error } = await admin
    .from("jobs")
    .insert({ owner_id: user.id, title: body.title || "Untitled Job" })
    .select()
    .single();

  if (error) {
    console.error("Job insert error:", error);
    return NextResponse.json({ error: error.message, details: error.details }, { status: 500 });
  }

  return NextResponse.json({ job });
}
