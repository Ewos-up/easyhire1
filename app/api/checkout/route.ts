import { NextResponse } from "next/server";
import Stripe from "stripe";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  console.log("POST /api/checkout — creating checkout session");
  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
    const origin = request.headers.get("origin") || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

    let userId = "";
    let email: string | undefined;

    try {
      const supabase = await createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        userId = user.id;
        email = user.email || undefined;
      }
    } catch {}

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      line_items: [{ price: process.env.STRIPE_PRICE_ID!, quantity: 1 }],
      ...(email ? { customer_email: email } : {}),
      metadata: { user_id: userId },
      success_url: `${origin}/dashboard?upgraded=1`,
      cancel_url: `${origin}/pricing`,
    });

    console.log("POST /api/checkout — session created:", session.id);
    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("POST /api/checkout — error:", err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
