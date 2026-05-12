"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { useParams } from "next/navigation";

type Step = "loading" | "consent" | "recording" | "complete" | "error";

interface Question {
  id: string;
  order_index: number;
  prompt_text: string;
}

interface JobInfo {
  title: string;
  prep_time_seconds: number;
  max_do_overs: number;
  max_answer_seconds: number;
}

export default function InterviewPage() {
  const params = useParams();
  const token = params.token as string;

  const [step, setStep] = useState<Step>("loading");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [job, setJob] = useState<JobInfo | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [completedQuestions, setCompletedQuestions] = useState<Set<number>>(new Set());
  const [prepCountdown, setPrepCountdown] = useState<number | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [recordedUrl, setRecordedUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [doOversLeft, setDoOversLeft] = useState(0);
  const [doOversUsed, setDoOversUsed] = useState(0);
  const [errorMessage, setErrorMessage] = useState("");

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const previewVideoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const init = async () => {
      try {
        const res = await fetch(`/api/interview/${token}`);
        if (!res.ok) {
          const data = await res.json();
          setErrorMessage(data.error || "Invalid invitation");
          setStep("error");
          return;
        }
        const data = await res.json();
        setQuestions(data.questions);
        setJob(data.job);
        setDoOversLeft(data.job.max_do_overs);
        setStep("consent");
      } catch {
        setErrorMessage("Failed to load interview.");
        setStep("error");
      }
    };
    init();
  }, [token]);

  const beginInterview = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });
      streamRef.current = stream;
    } catch {
      setErrorMessage("Camera and microphone access is required.");
      setStep("error");
      return;
    }
    setPrepCountdown(job?.prep_time_seconds || 30);
    setStep("recording");
  }, [job]);

  useEffect(() => {
    if (prepCountdown === null || prepCountdown <= 0) return;
    const t = setInterval(() => {
      setPrepCountdown((prev) => (prev && prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, [prepCountdown]);

  const startRecording = useCallback(() => {
    if (!streamRef.current) return;
    chunksRef.current = [];
    setRecordedBlob(null);
    setRecordedUrl("");
    setElapsedSeconds(0);
    setIsRecording(true);

    const recorder = new MediaRecorder(streamRef.current, {
      mimeType: "video/webm",
    });
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data);
    };
    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: "video/webm" });
      setRecordedBlob(blob);
      setRecordedUrl(URL.createObjectURL(blob));
    };
    recorder.start();
    mediaRecorderRef.current = recorder;

    const maxSeconds = job?.max_answer_seconds || 60;
    const t = setInterval(() => {
      setElapsedSeconds((prev) => {
        if (prev >= maxSeconds - 1) {
          clearInterval(t);
          if (mediaRecorderRef.current?.state === "recording") {
            mediaRecorderRef.current.stop();
          }
          setIsRecording(false);
          return maxSeconds;
        }
        return prev + 1;
      });
    }, 1000);
    timerRef.current = t;
  }, [job]);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current?.state === "recording") {
      mediaRecorderRef.current.stop();
    }
    if (timerRef.current) clearInterval(timerRef.current);
    setIsRecording(false);
  }, []);

  const skipPrep = useCallback(() => {
    setPrepCountdown(0);
    startRecording();
  }, [startRecording]);

  const submitAnswer = useCallback(async () => {
    if (!recordedBlob || !job || !token) return;
    setSubmitting(true);

    try {
      const question = questions[currentQuestionIndex];

      const intentRes = await fetch(`/api/interview/${token}/upload-intent`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ order_index: question.order_index }),
      });
      const intentData = await intentRes.json();
      if (!intentRes.ok) throw new Error(intentData.error);

      const uploadRes = await fetch(intentData.url, {
        method: "PUT",
        body: recordedBlob,
        headers: { "Content-Type": "video/webm" },
      });
      if (!uploadRes.ok) throw new Error("Upload failed");

      const submitRes = await fetch(`/api/interview/${token}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          job_question_id: question.id,
          video_path: intentData.path,
          video_url: intentData.url.split("?")[0],
          duration_seconds: elapsedSeconds,
          do_overs_used: doOversUsed,
        }),
      });
      if (!submitRes.ok) {
        const e = await submitRes.json();
        throw new Error(e.error);
      }

      setCompletedQuestions((prev) => new Set(prev).add(currentQuestionIndex));
      setDoOversLeft(job.max_do_overs);
      setDoOversUsed(0);

      if (currentQuestionIndex >= questions.length - 1) {
        await fetch(`/api/interview/${token}/complete`, { method: "POST" });
        setStep("complete");
      } else {
        setCurrentQuestionIndex((prev) => prev + 1);
        setRecordedBlob(null);
        setRecordedUrl("");
        setPrepCountdown(job.prep_time_seconds);
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Submission failed"
      );
    }

    setSubmitting(false);
  }, [
    recordedBlob,
    job,
    token,
    questions,
    currentQuestionIndex,
    elapsedSeconds,
    doOversUsed,
  ]);

  const rerecord = useCallback(() => {
    setRecordedBlob(null);
    setRecordedUrl("");
    setDoOversLeft((prev) => prev - 1);
    setDoOversUsed((prev) => prev + 1);
  }, []);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  if (step === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (step === "error") {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="w-full max-w-md space-y-4 text-center">
          <h1 className="text-2xl font-bold">Something went wrong</h1>
          <p className="text-muted-foreground">{errorMessage}</p>
        </div>
      </div>
    );
  }

  if (step === "consent") {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="w-full max-w-lg space-y-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold tracking-tight">
              {job?.title || "Job Interview"}
            </h1>
            <p className="mt-2 text-muted-foreground">
              You will answer {questions.length} questions by recording video
              responses.
            </p>
          </div>
          <div className="space-y-4 rounded-xl border bg-card p-6">
            <p className="text-sm leading-relaxed">
              This interview will use your camera and microphone. Your answers
              will be recorded and reviewed by the hiring team. Make sure you
              are in a quiet, well-lit environment.
            </p>
            <ul className="space-y-1 text-sm text-muted-foreground">
              <li>
                &bull; You&apos;ll have {job?.prep_time_seconds || 30} seconds
                to prepare per question
              </li>
              <li>
                &bull; Each answer can be up to{" "}
                {job?.max_answer_seconds || 60} seconds long
              </li>
              <li>
                &bull; You can re-record up to {job?.max_do_overs || 1}{" "}
                time(s) per question
              </li>
            </ul>
          </div>
          <button
            onClick={beginInterview}
            className="inline-flex h-10 w-full items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90"
          >
            Begin interview
          </button>
        </div>
      </div>
    );
  }

  if (step === "complete") {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="w-full max-w-lg space-y-6 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
            <svg
              className="h-8 w-8 text-green-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Thank you!</h1>
          <p className="text-muted-foreground">
            Your responses have been submitted successfully. You can close this
            window.
          </p>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + (recordedBlob ? 1 : 0)) / questions.length) * 100;

  return (
    <div className="mx-auto flex min-h-screen max-w-2xl flex-col p-4">
      <div className="flex-1 space-y-6 pt-8">
        <div className="h-1.5 w-full rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="flex justify-between text-xs text-muted-foreground">
          <span>
            Question {currentQuestionIndex + 1} of {questions.length}
          </span>
          <span className="flex gap-1">
            {Array.from({ length: questions.length }, (_, i) => (
              <span
                key={i}
                className={
                  completedQuestions.has(i)
                    ? "text-primary"
                    : i === currentQuestionIndex
                      ? "text-foreground"
                      : ""
                }
              >
                {completedQuestions.has(i) ? "\u25CF" : "\u25CB"}
              </span>
            ))}
          </span>
        </div>

        <div className="rounded-xl border bg-card p-6">
          <p className="text-lg font-semibold leading-relaxed">
            {currentQuestion?.prompt_text}
          </p>
        </div>

        {prepCountdown !== null && prepCountdown > 0 && (
          <div className="space-y-4 text-center">
            <p className="text-lg font-medium">Prepare your answer</p>
            <p className="text-5xl font-bold text-primary">{prepCountdown}s</p>
            <button
              onClick={skipPrep}
              className="text-sm text-muted-foreground underline transition-colors hover:text-foreground"
            >
              Skip prep
            </button>
          </div>
        )}

        {prepCountdown === 0 && !recordedBlob && !isRecording && (
          <button
            onClick={startRecording}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-md bg-red-600 px-4 text-sm font-medium text-white shadow transition-colors hover:bg-red-700"
          >
            <span className="h-3 w-3 animate-pulse rounded-full bg-white" />
            Start recording
          </button>
        )}

        {isRecording && (
          <div className="space-y-4 text-center">
            <div className="flex items-center justify-center gap-2">
              <span className="h-3 w-3 animate-pulse rounded-full bg-red-600" />
              <span className="text-lg font-medium tabular-nums">
                Recording... {elapsedSeconds}s
              </span>
            </div>
            <video
              ref={previewVideoRef}
              autoPlay
              muted
              playsInline
              className="mx-auto max-h-64 rounded-lg bg-black"
            />
            <button
              onClick={stopRecording}
              className="inline-flex h-10 items-center justify-center rounded-md bg-red-600 px-4 text-sm font-medium text-white shadow transition-colors hover:bg-red-700"
            >
              Stop recording
            </button>
          </div>
        )}

        {recordedUrl && !isRecording && (
          <div className="space-y-4">
            <video
              src={recordedUrl}
              controls
              className="mx-auto max-h-64 rounded-lg bg-black"
            />
            <div className="flex gap-3">
              <button
                onClick={submitAnswer}
                disabled={submitting}
                className="inline-flex h-10 flex-1 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90 disabled:opacity-50"
              >
                {submitting ? "Submitting..." : "Submit this answer"}
              </button>
              {doOversLeft > 0 && (
                <button
                  onClick={rerecord}
                  disabled={submitting}
                  className="inline-flex h-10 items-center justify-center rounded-md border border-input bg-background px-4 text-sm font-medium shadow-sm transition-colors hover:bg-accent disabled:opacity-50"
                >
                  Re-record ({doOversLeft} left)
                </button>
              )}
            </div>
          </div>
        )}

        {errorMessage && (
          <p className="text-sm text-red-600">{errorMessage}</p>
        )}
      </div>
    </div>
  );
}
