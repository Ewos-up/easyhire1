import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Plus } from "lucide-react";

export default function JobsPage() {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            href="/dashboard"
            className="text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Jobs</h1>
            <p className="text-muted-foreground">
              Create and manage your job postings.
            </p>
          </div>
        </div>
        <Button>
          <Plus className="h-4 w-4" />
          New job
        </Button>
      </div>
      <div className="rounded-xl border bg-card p-12 text-center">
        <p className="text-muted-foreground">
          No jobs yet. Create your first job posting to get started.
        </p>
      </div>
    </div>
  );
}
