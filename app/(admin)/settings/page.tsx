import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BillingButton } from "./BillingButton";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("subscription_status, stripe_customer_id")
    .eq("id", user.id)
    .single();

  const isPro = profile?.subscription_status === "pro";

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <Link href="/dashboard" className="text-neutral-400 hover:text-neutral-700">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-neutral-900">Settings</h1>
          <p className="text-sm text-neutral-500">Manage your account and billing.</p>
        </div>
      </div>

      <div className="space-y-6">
        <section className="rounded-lg border bg-white p-6">
          <h2 className="text-base font-medium text-neutral-900">Account</h2>
          <p className="mt-1 text-sm text-neutral-500">{user.email}</p>
        </section>

        <section className="rounded-lg border bg-white p-6">
          <h2 className="text-base font-medium text-neutral-900">Plan & Billing</h2>
          <div className="mt-3 flex items-center gap-2">
            <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-medium text-neutral-700">
              {isPro ? "Pro" : "Free"}
            </span>
          </div>

          <ul className="mt-4 space-y-1.5 text-sm text-neutral-600">
            {isPro ? (
              <>
                <li>10 active jobs</li>
                <li>50 invitations per month</li>
                <li>10 GB video storage</li>
                <li>No watermark</li>
              </>
            ) : (
              <>
                <li>1 active job</li>
                <li>5 invitations per month</li>
                <li>500 MB video storage</li>
                <li>EasyHire watermark</li>
              </>
            )}
          </ul>

          <div className="mt-5">
            {isPro ? (
              <BillingButton />
            ) : (
              <Link
                href="/pricing"
                className="inline-flex h-9 items-center justify-center rounded-md bg-neutral-900 px-4 text-sm font-medium text-white transition-colors hover:bg-neutral-800"
              >
                Upgrade to Pro — $49/mo
              </Link>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
