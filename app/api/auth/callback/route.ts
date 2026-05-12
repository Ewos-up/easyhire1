import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  console.log("GET /api/auth/callback — exchanging code for session");

  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/dashboard";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      console.log("GET /api/auth/callback — session set, redirecting to", next);
      return NextResponse.redirect(`${origin}${next}`);
    }
    console.error("GET /api/auth/callback — error:", error.message);
  }

  return NextResponse.redirect(`${origin}/login?error=auth_failed`);
}
