"use server";

import { createClient } from "@/lib/supabase/server";

export async function createJob(formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthorized" };
  }

  const title = formData.get("title") as string || "Untitled Job";
  
  const { data: job, error } = await supabase
    .from("jobs")
    .insert({ owner_id: user.id, title })
    .select()
    .single();

  if (error) {
    console.error("Job insert error:", error);
    return { error: error.message };
  }

  return { jobId: job.id };
}
