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

export function CreateJobButton() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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
      <DialogContent className="bg-white">
        <DialogHeader>
          <DialogTitle>Create new job</DialogTitle>
        </DialogHeader>
        <div className="py-4 space-y-4">
          <Input
            placeholder="Job title (e.g. Senior Developer)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e: React.KeyboardEvent) => e.key === "Enter" && handleCreate()}
          />
          {error && (
            <p className="text-sm text-red-600">{error}</p>
          )}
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
