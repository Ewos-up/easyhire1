"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Plus } from "lucide-react";
import { createJob } from "@/app/actions/create-job";

export function NewJobButton({
  isPro,
  jobCount,
}: {
  isPro: boolean;
  jobCount: number;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const canCreate = isPro || jobCount < 1;

  if (!canCreate) {
    return (
      <Button variant="outline" onClick={() => router.push("/pricing")}>
        <Plus className="h-4 w-4" /> Upgrade to add more
      </Button>
    );
  }

  const handleCreate = async () => {
    setLoading(true);
    setError("");

    const formData = new FormData();
    formData.set("title", title || "Untitled Job");

    const result = await createJob(formData);

    if (result.error) {
      setError(result.error);
    } else if (result.jobId) {
      setOpen(false);
      router.push(`/jobs/${result.jobId}`);
    }
    setLoading(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Button onClick={() => setOpen(true)}>
        <Plus className="h-4 w-4" /> New job
      </Button>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create new job</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <Input
            placeholder="Job title (e.g. Senior Developer)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e: React.KeyboardEvent) =>
              e.key === "Enter" && handleCreate()
            }
          />
          {error && <p className="text-sm text-red-600">{error}</p>}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={handleCreate} disabled={loading}>
            {loading ? "Creating..." : "Create job"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
