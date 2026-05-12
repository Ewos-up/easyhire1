export default function PrivacyPage() {
  return (
    <div className="py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <h1 className="text-4xl font-bold tracking-tight">Privacy Policy</h1>
        <p className="mt-2 text-sm text-muted-foreground">Last updated: May 2026</p>
        <div className="mt-10 space-y-8 text-sm leading-relaxed text-muted-foreground">
          <section>
            <h2 className="text-lg font-semibold text-foreground">1. Information we collect</h2>
            <p className="mt-2">
              We collect information you provide when creating an account, posting a job, or inviting
              a candidate. This includes your name, email address, company name, and any data you
              submit through the platform.
            </p>
            <p className="mt-2">
              When candidates record video responses, those recordings are stored securely and are
              only accessible to the employer who sent the invitation.
            </p>
          </section>
          <section>
            <h2 className="text-lg font-semibold text-foreground">2. How we use your information</h2>
            <p className="mt-2">
              We use your information to operate the EasyHire platform, process your subscription,
              send notifications about invitations and submissions, and provide customer support.
            </p>
            <p className="mt-2">
              We do not sell your personal data to third parties. We do not use candidate video
              recordings for training or any purpose beyond the specific interview they were
              submitted for.
            </p>
          </section>
          <section>
            <h2 className="text-lg font-semibold text-foreground">3. Data storage and security</h2>
            <p className="mt-2">
              All data is stored on Supabase, hosted on secure cloud infrastructure. Video files
              are encrypted at rest and in transit. Access to candidate data is restricted to the
              employer who owns the job posting.
            </p>
          </section>
          <section>
            <h2 className="text-lg font-semibold text-foreground">4. Data retention</h2>
            <p className="mt-2">
              We retain your account data for as long as your account is active. If you delete your
              account, we delete your jobs, invitations, and associated video submissions within 30
              days. Candidate video submissions are retained for the duration of the job posting or
              until the employer deletes them.
            </p>
          </section>
          <section>
            <h2 className="text-lg font-semibold text-foreground">5. Your rights</h2>
            <p className="mt-2">
              You have the right to access, correct, or delete your personal data at any time. You
              can do this through your account settings or by contacting us at
              privacy@easyhire.com.
            </p>
          </section>
          <section>
            <h2 className="text-lg font-semibold text-foreground">6. Third-party services</h2>
            <p className="mt-2">
              EasyHire uses Stripe for payment processing and Supabase for database and storage.
              Each service has its own privacy policy governing how they handle your data. We do
              not share video recordings or interview data with any third party.
            </p>
          </section>
          <section>
            <h2 className="text-lg font-semibold text-foreground">7. Contact</h2>
            <p className="mt-2">
              If you have questions about this privacy policy, contact us at privacy@easyhire.com.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
