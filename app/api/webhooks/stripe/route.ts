import { NextResponse } from "next/server";
import Stripe from "stripe";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  console.log("POST /api/webhooks/stripe — webhook received");

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
  const sig = request.headers.get("stripe-signature");
  const body = await request.text();

  if (!sig) {
    return NextResponse.json({ error: "No signature" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch (err) {
    console.error("POST /api/webhooks/stripe — signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const admin = createAdminClient();

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const userId = session.metadata?.user_id;

    if (userId) {
      console.log("POST /api/webhooks/stripe — upgrading user:", userId);
      await admin
        .from("profiles")
        .update({
          subscription_status: "pro",
          stripe_customer_id: session.customer,
        })
        .eq("id", userId);
    }
  }

  if (event.type === "customer.subscription.deleted") {
    const subscription = event.data.object as Stripe.Subscription;

    const { data: profiles } = await admin
      .from("profiles")
      .select("id")
      .eq("stripe_customer_id", subscription.customer);

    if (profiles && profiles.length > 0) {
      for (const profile of profiles) {
        console.log("POST /api/webhooks/stripe — downgrading user:", profile.id);
        await admin
          .from("profiles")
          .update({ subscription_status: "free" })
          .eq("id", profile.id);
      }
    }
  }

  return NextResponse.json({ received: true });
}
