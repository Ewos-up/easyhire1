"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
  useDroppable,
  useDraggable,
  type DragStartEvent,
  type DragEndEvent,
} from "@dnd-kit/core";
import { ArrowLeft, GripVertical, CheckCircle2, Clock } from "lucide-react";

const COLUMNS = ["Pending", "Shortlisted", "Approved", "Rejected"] as const;

const columnColors: Record<string, { header: string; border: string; badge: string }> = {
  Pending: {
    header: "bg-amber-50 text-amber-700 border-amber-200",
    border: "border-amber-200",
    badge: "bg-amber-100 text-amber-700",
  },
  Shortlisted: {
    header: "bg-blue-50 text-blue-700 border-blue-200",
    border: "border-blue-200",
    badge: "bg-blue-100 text-blue-700",
  },
  Approved: {
    header: "bg-emerald-50 text-emerald-700 border-emerald-200",
    border: "border-emerald-200",
    badge: "bg-emerald-100 text-emerald-700",
  },
  Rejected: {
    header: "bg-red-50 text-red-700 border-red-200",
    border: "border-red-200",
    badge: "bg-red-100 text-red-700",
  },
};

interface Candidate {
  id: string;
  full_name: string | null;
  email: string | null;
  status: string;
  completed_at: string | null;
}

function Column({
  status,
  candidates,
}: {
  status: string;
  candidates: Candidate[];
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  const colors = columnColors[status];

  return (
    <div
      ref={setNodeRef}
      className={`flex w-72 shrink-0 flex-col rounded-xl border bg-neutral-50/50 ${
        isOver ? "ring-2 ring-neutral-400" : ""
      }`}
    >
      <div
        className={`flex items-center justify-between rounded-t-xl border-b px-4 py-3 ${colors.header}`}
      >
        <span className="text-sm font-semibold">{status}</span>
        <span className="rounded-full bg-white/60 px-2 py-0.5 text-xs font-medium">
          {candidates.length}
        </span>
      </div>
      <div className="flex flex-col gap-2 p-3 overflow-y-auto max-h-[calc(100vh-220px)]">
        {candidates.length === 0 && (
          <div className="py-8 text-center text-xs text-neutral-400">
            Drag candidates here
          </div>
        )}
        {candidates.map((c) => (
          <KanbanCard key={c.id} candidate={c} />
        ))}
      </div>
    </div>
  );
}

function KanbanCard({ candidate }: { candidate: Candidate }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging,
  } = useDraggable({ id: candidate.id });

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
    opacity: isDragging ? 0.4 : 1,
  } : { opacity: 1 };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="rounded-lg border bg-white p-3 shadow-sm"
    >
      <div className="flex items-start gap-2">
        <button
          {...attributes}
          {...listeners}
          className="mt-0.5 cursor-grab text-neutral-400 hover:text-neutral-700"
        >
          <GripVertical className="h-4 w-4" />
        </button>
        <div className="flex-1 min-w-0">
          <Link
            href={`/candidates/${candidate.id}`}
            className="text-sm font-medium text-neutral-900 hover:underline block truncate"
          >
            {candidate.full_name || "Unnamed"}
          </Link>
          {candidate.email && (
            <p className="text-xs text-neutral-500 truncate mt-0.5">
              {candidate.email}
            </p>
          )}
          <div className="mt-2">
            {candidate.completed_at ? (
              <span className="inline-flex items-center gap-1 text-xs text-emerald-600">
                <CheckCircle2 className="h-3 w-3" /> Completed
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-xs text-neutral-400">
                <Clock className="h-3 w-3" /> Pending
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function DragOverlayCard({ candidate }: { candidate: Candidate }) {
  return (
    <div className="rounded-lg border bg-white p-3 shadow-lg scale-105">
      <div className="flex items-start gap-2">
        <div className="mt-0.5 text-neutral-400">
          <GripVertical className="h-4 w-4" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate text-neutral-900">
            {candidate.full_name || "Unnamed"}
          </p>
          {candidate.email && (
            <p className="text-xs text-neutral-500 truncate mt-0.5">
              {candidate.email}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export function KanbanBoard({
  job,
  candidates: initialCandidates,
}: {
  job: { id: string; title: string };
  candidates: Candidate[];
}) {
  const router = useRouter();
  const [candidates, setCandidates] = useState(initialCandidates);
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    })
  );

  const activeCandidate = activeId
    ? candidates.find((c) => c.id === activeId)
    : null;

  const grouped = {
    Pending: candidates.filter((c) => c.status === "Pending"),
    Shortlisted: candidates.filter((c) => c.status === "Shortlisted"),
    Approved: candidates.filter((c) => c.status === "Approved"),
    Rejected: candidates.filter((c) => c.status === "Rejected"),
  };

  const handleDragStart = useCallback((event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  }, []);

  const handleDragEnd = useCallback(
    async (event: DragEndEvent) => {
      const { active, over } = event;
      setActiveId(null);

      if (!over) return;

      const draggedId = active.id as string;
      const targetStatus = over.id as string;

      if (!COLUMNS.includes(targetStatus as typeof COLUMNS[number])) return;

      const dragged = candidates.find((c) => c.id === draggedId);
      if (!dragged || dragged.status === targetStatus) return;

      const previousStatus = dragged.status;

      setCandidates((prev) =>
        prev.map((c) =>
          c.id === draggedId ? { ...c, status: targetStatus } : c
        )
      );

      const res = await fetch(`/api/admin/candidates/${draggedId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: targetStatus }),
      });

      if (!res.ok) {
        setCandidates((prev) =>
          prev.map((c) =>
            c.id === draggedId ? { ...c, status: previousStatus } : c
          )
        );
      }

      router.refresh();
    },
    [candidates, router]
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link
          href={`/jobs/${job.id}`}
          className="text-neutral-400 hover:text-neutral-700"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-neutral-900">{job.title}</h1>
          <p className="text-sm text-neutral-500">
            Pipeline · {candidates.length} candidate
            {candidates.length !== 1 ? "s" : ""}
          </p>
        </div>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-4 overflow-x-auto pb-4">
          {COLUMNS.map((status) => (
            <Column
              key={status}
              status={status}
              candidates={grouped[status]}
            />
          ))}
        </div>

        <DragOverlay>
          {activeCandidate && <DragOverlayCard candidate={activeCandidate} />}
        </DragOverlay>
      </DndContext>
    </div>
  );
}