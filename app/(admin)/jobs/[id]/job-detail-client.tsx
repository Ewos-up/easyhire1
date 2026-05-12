"use client";

import { useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  UserPlus,
  Copy,
  Check,
  BarChart3,
  Users,
  ThumbsUp,
  XCircle,
  ExternalLink,
  GripVertical,
  Trash2,
} from "lucide-react";

interface Job {
  id: string;
  title: string;
  description: string | null;
  prep_time_seconds: number;
  max_do_overs: number;
  max_answer_seconds: number;
  is_active: boolean;
}

interface Question {
  id: string;
  order_index: number;
  prompt_text: string;
}

interface Candidate {
  id: string;
  full_name: string | null;
  email: string | null;
  status: string;
  invite_token: string;
  completed_at: string | null;
  created_at: string;
}

const STATUSES = ["Pending", "Shortlisted", "Approved", "Rejected"];

const TABS = ["Overview", "Pipeline", "Questions", "Settings"] as const;

const statusIcons: Record<string, React.ReactNode> = {
  Pending: <BarChart3 className="h-4 w-4 text-amber-500" />,
  Shortlisted: <Users className="h-4 w-4 text-blue-500" />,
  Approved: <ThumbsUp className="h-4 w-4 text-emerald-500" />,
  Rejected: <XCircle className="h-4 w-4 text-red-500" />,
};

const statusColors: Record<string, string> = {
  Pending: "bg-amber-100 text-amber-700",
  Shortlisted: "bg-blue-100 text-blue-700",
  Approved: "bg-emerald-100 text-emerald-700",
  Rejected: "bg-red-100 text-red-700",
};

function InlineStatusSelect({ candidate }: { candidate: Candidate }) {
  const router = useRouter();
  const [updating, setUpdating] = useState(false);

  const handleChange = useCallback(async (newStatus: string) => {
    setUpdating(true);
    await fetch(`/api/admin/candidates/${candidate.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    setUpdating(false);
    router.refresh();
  }, [candidate.id, router]);

  return (
    <select
      value={candidate.status}
      onChange={(e) => handleChange(e.target.value)}
      disabled={updating}
      className={`rounded-full border-0 px-2.5 py-0.5 text-xs font-medium outline-none cursor-pointer ${
        statusColors[candidate.status] || "bg-neutral-100 text-neutral-700"
      }`}
    >
      {STATUSES.map((s) => (
        <option key={s} value={s} className="text-neutral-900 bg-white">
          {s}
        </option>
      ))}
    </select>
  );
}

const columnColorsKanban: Record<string, string> = {
  Pending: "border-amber-200 bg-amber-50/50",
  Shortlisted: "border-blue-200 bg-blue-50/50",
  Approved: "border-emerald-200 bg-emerald-50/50",
  Rejected: "border-red-200 bg-red-50/50",
};

const statusLabelColors: Record<string, string> = {
  Pending: "bg-amber-100 text-amber-700",
  Shortlisted: "bg-blue-100 text-blue-700",
  Approved: "bg-emerald-100 text-emerald-700",
  Rejected: "bg-red-100 text-red-700",
};

function PipelineKanban({ candidates }: { candidates: Candidate[] }) {
  const router = useRouter();
  const [items, setItems] = useState(candidates);
  const dragId = useRef<string | null>(null);

  const grouped = STATUSES.reduce((acc, s) => {
    acc[s] = items.filter((c) => c.status === s);
    return acc;
  }, {} as Record<string, Candidate[]>);

  const handleDragStart = (e: React.DragEvent, id: string) => {
    dragId.current = id;
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDrop = async (e: React.DragEvent, newStatus: string) => {
    e.preventDefault();
    const id = dragId.current;
    if (!id) return;

    const candidate = items.find((c) => c.id === id);
    if (!candidate || candidate.status === newStatus) return;

    const prevStatus = candidate.status;

    setItems((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: newStatus } : c))
    );

    dragId.current = null;

    const res = await fetch(`/api/admin/candidates/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });

    if (!res.ok) {
      setItems((prev) =>
        prev.map((c) => (c.id === id ? { ...c, status: prevStatus } : c))
      );
    }

    router.refresh();
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {STATUSES.map((status) => (
        <div
          key={status}
          onDragOver={handleDragOver}
          onDrop={(e) => handleDrop(e, status)}
          className={`flex w-72 shrink-0 flex-col rounded-xl border ${columnColorsKanban[status]}`}
        >
          <div className="flex items-center justify-between border-b px-4 py-3">
            <span className="text-sm font-semibold">{status}</span>
            <span className="rounded-full bg-white/60 px-2 py-0.5 text-xs font-medium">
              {grouped[status].length}
            </span>
          </div>
          <div className="flex flex-col gap-2 p-3 min-h-[100px]">
            {grouped[status].length === 0 && (
              <div className="py-6 text-center text-xs text-neutral-400">
                Drop candidates here
              </div>
            )}
            {grouped[status].map((c) => (
              <div
                key={c.id}
                draggable
                onDragStart={(e) => handleDragStart(e, c.id)}
                className="rounded-lg border bg-white p-3 shadow-sm cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow"
              >
                <div className="flex items-start gap-2">
                  <GripVertical className="mt-0.5 h-4 w-4 shrink-0 text-neutral-300" />
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/candidates/${c.id}`}
                      className="text-sm font-medium text-neutral-900 hover:underline block truncate"
                    >
                      {c.full_name || "Unnamed"}
                    </Link>
                    {c.email && (
                      <p className="text-xs text-neutral-500 truncate mt-0.5">{c.email}</p>
                    )}
                    <span className={`mt-2 inline-block rounded-full px-2 py-0.5 text-xs font-medium ${statusLabelColors[c.status]}`}>
                      {c.status}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function JobDetailClient({
  job,
  questions: initialQuestions,
  candidates,
}: {
  job: Job;
  questions: Question[];
  candidates: Candidate[];
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<
    (typeof TABS)[number]
  >("Overview");
  const [questions, setQuestions] = useState<Question[]>(
    initialQuestions.length
      ? initialQuestions
      : Array.from({ length: 5 }, (_, i) => ({
          id: "",
          order_index: i + 1,
          prompt_text: "",
        }))
  );
  const [title, setTitle] = useState(job.title);
  const [description, setDescription] = useState(job.description || "");
  const [prepTime, setPrepTime] = useState(job.prep_time_seconds);
  const [maxDoOvers, setMaxDoOvers] = useState(job.max_do_overs);
  const [maxAnswerSecs, setMaxAnswerSecs] = useState(job.max_answer_seconds);
  const [saving, setSaving] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const copyInviteLink = async (token: string) => {
    await navigator.clipboard.writeText(
      `${window.location.origin}/interview/${token}`
    );
    setCopiedId(token);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDelete = async () => {
    const res = await fetch(`/api/admin/jobs/${job.id}`, { method: "DELETE" });
    if (res.ok) router.push("/dashboard");
  };

  const statusCounts = {
    Pending: candidates.filter((c) => c.status === "Pending").length,
    Shortlisted: candidates.filter((c) => c.status === "Shortlisted").length,
    Approved: candidates.filter((c) => c.status === "Approved").length,
    Rejected: candidates.filter((c) => c.status === "Rejected").length,
  };

  const statusCards = [
    { key: "Pending", label: "Pending", icon: statusIcons.Pending, color: "border-l-amber-400" },
    { key: "Shortlisted", label: "Shortlisted", icon: statusIcons.Shortlisted, color: "border-l-blue-400" },
    { key: "Approved", label: "Approved", icon: statusIcons.Approved, color: "border-l-emerald-400" },
    { key: "Rejected", label: "Rejected", icon: statusIcons.Rejected, color: "border-l-red-400" },
  ];

  const saveQuestions = async () => {
    setSaving(true);
    await fetch(`/api/admin/jobs/${job.id}/questions`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        questions: questions.map((q) => ({
          order_index: q.order_index,
          prompt_text: q.prompt_text,
        })),
      }),
    });
    setSaving(false);
    router.refresh();
  };

  const saveSettings = async () => {
    setSaving(true);
    await fetch(`/api/admin/jobs/${job.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        description,
        prep_time_seconds: prepTime,
        max_do_overs: maxDoOvers,
        max_answer_seconds: maxAnswerSecs,
      }),
    });
    setSaving(false);
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link
          href="/dashboard"
          className="text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-bold tracking-tight">{job.title}</h1>
          {job.description && (
            <p className="text-sm text-muted-foreground">{job.description}</p>
          )}
        </div>
        <Link href={`/jobs/${job.id}/invite`}>
          <Button>
            <UserPlus className="h-4 w-4" /> Invite candidate
          </Button>
        </Link>
      </div>

      <div className="border-b">
        <div className="flex gap-6">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-3 text-sm font-medium transition-colors border-b-2 ${
                activeTab === tab
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {activeTab === "Overview" && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {statusCards.map(({ key, label, icon, color }) => (
            <div
              key={key}
              className={`rounded-xl border bg-white p-5 border-l-4 ${color}`}
            >
              <div className="flex items-center gap-3 mb-3">
                {icon}
                <p className="text-sm text-muted-foreground">{label}</p>
              </div>
              <p className="text-3xl font-bold">
                {statusCounts[key as keyof typeof statusCounts]}
              </p>
            </div>
          ))}
        </div>
      )}

      {activeTab === "Pipeline" && (
        <div className="space-y-4">
          {candidates.length === 0 ? (
            <div className="rounded-xl border bg-white p-16 text-center">
              <p className="text-neutral-500">No candidates invited yet.</p>
            </div>
          ) : (
            <PipelineKanban candidates={candidates} />
          )}
        </div>
      )}

      {activeTab === "Questions" && (
        <div className="max-w-2xl space-y-4">
          <p className="text-sm text-muted-foreground">
            Write up to 5 interview questions candidates will answer.
          </p>
          {questions.map((q, i) => (
            <div
              key={i}
              className="rounded-xl border bg-white p-5 space-y-2"
            >
              <label className="text-sm font-medium">
                Question {q.order_index}
              </label>
              <textarea
                value={q.prompt_text}
                onChange={(e) => {
                  const next = [...questions];
                  next[i] = { ...next[i], prompt_text: e.target.value };
                  setQuestions(next);
                }}
                rows={2}
                className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                placeholder="Enter your interview question..."
              />
            </div>
          ))}
          <Button onClick={saveQuestions} disabled={saving}>
            {saving ? "Saving..." : "Save questions"}
          </Button>
        </div>
      )}

      {activeTab === "Settings" && (
        <div className="max-w-lg space-y-5">
          <div className="space-y-2">
            <label className="text-sm font-medium">Job title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Prep time (s)</label>
              <input
                type="number"
                value={prepTime}
                onChange={(e) => setPrepTime(Number(e.target.value))}
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Max answer (s)</label>
              <input
                type="number"
                value={maxAnswerSecs}
                onChange={(e) => setMaxAnswerSecs(Number(e.target.value))}
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Do-overs</label>
              <input
                type="number"
                value={maxDoOvers}
                onChange={(e) => setMaxDoOvers(Number(e.target.value))}
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm"
              />
            </div>
          </div>
          <Button onClick={saveSettings} disabled={saving}>
            {saving ? "Saving..." : "Save settings"}
          </Button>

          <hr className="border-neutral-200" />

          <div>
            {confirmDelete ? (
              <div className="space-y-3">
                <p className="text-sm text-red-600">
                  Are you sure? This will permanently delete this job and all candidate data.
                </p>
                <div className="flex gap-2">
                  <Button onClick={handleDelete} variant="destructive" size="sm">
                    Delete permanently
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setConfirmDelete(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setConfirmDelete(true)}
                className="text-red-600 border-red-200 hover:bg-red-50"
              >
                <Trash2 className="h-4 w-4 mr-1" /> Delete job
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
