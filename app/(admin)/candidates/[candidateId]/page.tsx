import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { notFound, redirect } from "next/navigation";
import { CandidateDetailClient } from "./candidate-detail-client";

export default async function CandidateDetailPage({
  params,
}: {
  params: Promise<{ candidateId: string }>;
}) {
  const { candidateId } = await params;

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: candidate, error: candidateError } = await supabase
    .from("candidates")
    .select("*, job_id, jobs!inner(owner_id, title)")
    .eq("id", candidateId)
    .single();

  if (candidateError || !candidate || candidate.jobs.owner_id !== user.id) {
    notFound();
  }

  const { data: answers } = await supabase
    .from("candidate_answers")
    .select("*, job_questions(prompt_text, order_index)")
    .eq("candidate_id", candidateId)
    .order("submitted_at");

  const adminClient = createAdminClient();
  const answersWithSignedUrls = await Promise.all(
    (answers || []).map(async (answer: any) => {
      const { data: signedData } = await adminClient.storage
        .from("interviews")
        .createSignedUrl(answer.video_path, 3600);

      return {
        ...answer,
        signed_url: signedData?.signedUrl || answer.video_url,
      };
    })
  );

  return (
    <CandidateDetailClient
      candidate={candidate}
      answers={answersWithSignedUrls}
    />
  );
}
