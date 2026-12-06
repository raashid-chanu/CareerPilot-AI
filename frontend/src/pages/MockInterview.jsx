import { useCallback, useEffect, useRef, useState } from "react";
import {
  FiAlertCircle,
  FiCheckCircle,
  FiClock,
  FiMessageSquare,
  FiMic,
  FiMicOff,
  FiPlay,
  FiSquare,
  FiVideo,
  FiVolume2,
} from "react-icons/fi";
import Spinner from "../components/Spinner";
import {
  completeInterviewSession,
  getInterviewHistory,
  getInterviewSession,
  startInterviewSession,
  submitInterviewAnswer,
} from "../services/interviewService";

const MODES = [
  {
    id: "text",
    label: "Text Interview",
    desc: "Structured technical & HR Q&A with detailed AI scoring.",
    icon: FiMessageSquare,
  },
  {
    id: "audio",
    label: "Audio Interview",
    desc: "Speak answers via microphone with live transcript & pacing metrics.",
    icon: FiMic,
  },
  {
    id: "video",
    label: "Video Interview",
    desc: "Practice on camera with live webcam preview, audio capture & feedback.",
    icon: FiVideo,
  },
];

const DOMAINS = [
  "Data Structures & Algorithms",
  "Full-Stack Web Development",
  "Backend & System Design",
  "AI / Machine Learning",
  "Behavioral & HR",
  "Database & SQL",
];

const DIFFICULTIES = ["Beginner", "Intermediate", "Advanced"];

const FILLER_WORDS = ["um", "uh", "like", "actually", "basically", "literally"];

function MockInterview() {
  const [mode, setMode] = useState("text");
  const [domain, setDomain] = useState(DOMAINS[0]);
  const [difficulty, setDifficulty] = useState("Intermediate");
  const [questionCount, setQuestionCount] = useState(5);

  const [session, setSession] = useState(null);
  const [history, setHistory] = useState([]);
  const [answerText, setAnswerText] = useState("");
  const [starting, setStarting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [error, setError] = useState("");

  // Media & Speech state for audio/video modes
  const [recording, setRecording] = useState(false);
  const [recordedSeconds, setRecordedSeconds] = useState(0);
  const [mediaUrl, setMediaUrl] = useState("");
  const [speechSupported] = useState(() =>
    Boolean(window.SpeechRecognition || window.webkitSpeechRecognition)
  );

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const recorderRef = useRef(null);
  const recognitionRef = useRef(null);
  const timerRef = useRef(null);
  const chunksRef = useRef([]);

  const loadHistory = useCallback(async () => {
    try {
      const data = await getInterviewHistory();
      setHistory(data);
    } catch {
      // ignore initial load error
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const stopMediaTracks = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore stop errors
      }
      recognitionRef.current = null;
    }
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      try {
        recorderRef.current.stop();
      } catch {
        // ignore stop errors
      }
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setRecording(false);
  }, []);

  useEffect(() => {
    return () => {
      stopMediaTracks();
    };
  }, [stopMediaTracks]);

  const speakQuestion = (text) => {
    if (!("speechSynthesis" in window) || !text) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1;
    window.speechSynthesis.speak(utterance);
  };

  const handleStart = async () => {
    setError("");
    setStarting(true);
    setAnswerText("");
    setMediaUrl("");
    setRecordedSeconds(0);
    stopMediaTracks();
    try {
      const created = await startInterviewSession({
        mode,
        domain,
        difficulty,
        questionCount,
      });
      setSession(created);
      await loadHistory();
      if (mode !== "text" && created.questions?.[0]?.question) {
        speakQuestion(created.questions[0].question);
      }
    } catch (err) {
      setError(err.message || "Could not start interview session.");
    } finally {
      setStarting(false);
    }
  };

  const handleStartRecording = async () => {
    setError("");
    setMediaUrl("");
    setRecordedSeconds(0);
    chunksRef.current = [];

    if (!navigator.mediaDevices?.getUserMedia) {
      setError(
        "Media capture is unavailable in this browser. You can still type your response below."
      );
      return;
    }

    try {
      const constraints =
        session?.mode === "video"
          ? { audio: true, video: true }
          : { audio: true };
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      if (session?.mode === "video" && videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      const recorder = new MediaRecorder(stream);
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onstop = () => {
        if (chunksRef.current.length > 0) {
          const blob = new Blob(chunksRef.current, {
            type: session?.mode === "video" ? "video/webm" : "audio/webm",
          });
          setMediaUrl(URL.createObjectURL(blob));
        }
      };
      recorder.start();
      recorderRef.current = recorder;

      const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = false;
        recognition.lang = "en-US";
        recognition.onresult = (event) => {
          let transcriptChunk = "";
          for (let i = event.resultIndex; i < event.results.length; i += 1) {
            if (event.results[i].isFinal) {
              transcriptChunk += `${event.results[i][0].transcript} `;
            }
          }
          if (transcriptChunk) {
            setAnswerText((prev) => `${prev}${transcriptChunk}`);
          }
        };
        recognition.start();
        recognitionRef.current = recognition;
      }

      setRecording(true);
      timerRef.current = setInterval(() => {
        setRecordedSeconds((s) => s + 1);
      }, 1000);
    } catch (err) {
      setError(
        err.message ||
          "Permission denied or device unavailable. Please allow microphone/camera access or type your answer."
      );
      stopMediaTracks();
    }
  };

  const handleStopRecording = () => {
    stopMediaTracks();
  };

  const computeDeliveryMetrics = (text) => {
    const words = text.trim().split(/\s+/).filter(Boolean);
    const wordCount = words.length;
    const fillerCount = words.filter((w) =>
      FILLER_WORDS.includes(w.toLowerCase().replace(/[^a-z]/g, ""))
    ).length;
    const minutes = recordedSeconds > 0 ? recordedSeconds / 60 : 0;
    const wpm = minutes > 0 ? Math.round(wordCount / minutes) : null;
    return {
      mode: session?.mode || "text",
      duration_seconds: recordedSeconds,
      word_count: wordCount,
      estimated_wpm: wpm,
      filler_word_count: fillerCount,
    };
  };

  const currentQuestionIndex = session
    ? (session.feedback_items || []).length
    : 0;
  const currentQuestion = session?.questions?.[currentQuestionIndex] || null;

  const handleSubmitAnswer = async (e) => {
    e.preventDefault();
    if (!session || !currentQuestion) return;
    if (answerText.trim().length < 5) {
      setError("Please provide a fuller answer (at least 5 characters).");
      return;
    }

    stopMediaTracks();
    setError("");
    setSubmitting(true);
    try {
      const deliveryMetrics = computeDeliveryMetrics(answerText);
      const updated = await submitInterviewAnswer(session.id, {
        questionIndex: currentQuestionIndex,
        answerText: answerText.trim(),
        deliveryMetrics,
      });
      setSession(updated);
      setAnswerText("");
      setMediaUrl("");
      setRecordedSeconds(0);
      await loadHistory();

      const nextIdx = (updated.feedback_items || []).length;
      if (
        updated.status !== "completed" &&
        updated.mode !== "text" &&
        updated.questions?.[nextIdx]?.question
      ) {
        speakQuestion(updated.questions[nextIdx].question);
      }
    } catch (err) {
      setError(err.message || "Failed to evaluate answer.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleFinishEarly = async () => {
    if (!session) return;
    stopMediaTracks();
    setError("");
    setCompleting(true);
    try {
      const completed = await completeInterviewSession(session.id);
      setSession(completed);
      await loadHistory();
    } catch (err) {
      setError(err.message || "Could not finalize interview.");
    } finally {
      setCompleting(false);
    }
  };

  const handleLoadSession = async (id) => {
    stopMediaTracks();
    setError("");
    try {
      const data = await getInterviewSession(id);
      setSession(data);
    } catch (err) {
      setError(err.message || "Could not load session.");
    }
  };

  return (
    <section className="min-h-screen bg-[#0F172A] px-4 py-12 text-white sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 xl:flex-row">
        {/* Left Sidebar: Configuration & History */}
        <div className="w-full space-y-6 xl:max-w-sm">
          <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
              AI Mock Interview
            </p>
            <h1 className="mt-1 text-2xl font-bold">Configure Session</h1>

            <div className="mt-5 space-y-3">
              <label className="block text-xs font-medium text-slate-300">
                Interview Mode
              </label>
              <div className="space-y-2">
                {MODES.map((m) => {
                  const Icon = m.icon;
                  const active = mode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMode(m.id)}
                      className={`flex w-full items-start gap-3 rounded-2xl border p-3.5 text-left transition ${
                        active
                          ? "border-cyan-400/50 bg-cyan-500/10"
                          : "border-white/10 bg-slate-800/50 hover:border-white/20"
                      }`}
                    >
                      <Icon
                        className={`mt-0.5 h-5 w-5 shrink-0 ${
                          active ? "text-cyan-400" : "text-slate-400"
                        }`}
                      />
                      <div>
                        <p className="text-sm font-semibold text-white">
                          {m.label}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-400">
                          {m.desc}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Interview Domain
                </label>
                <select
                  value={domain}
                  onChange={(e) => setDomain(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-slate-800 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
                >
                  {DOMAINS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Difficulty
                  </label>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-slate-800 px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
                  >
                    {DIFFICULTIES.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Questions
                  </label>
                  <select
                    value={questionCount}
                    onChange={(e) => setQuestionCount(Number(e.target.value))}
                    className="w-full rounded-xl border border-white/10 bg-slate-800 px-3 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
                  >
                    {[3, 5, 7].map((cnt) => (
                      <option key={cnt} value={cnt}>
                        {cnt} Questions
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="button"
                onClick={handleStart}
                disabled={starting}
                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 py-3 text-sm font-semibold text-white shadow-lg shadow-cyan-500/20 disabled:opacity-60"
              >
                <FiPlay className="h-4 w-4" />
                {starting ? "Generating Questions..." : "Start Mock Interview"}
              </button>
            </div>
          </div>

          {/* Session History */}
          <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-6">
            <h2 className="flex items-center gap-2 text-base font-semibold">
              <FiClock className="h-4 w-4 text-cyan-400" />
              Past Sessions
            </h2>
            {history.length === 0 ? (
              <p className="mt-3 text-xs text-slate-400">
                No interview sessions yet.
              </p>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {history.slice(0, 8).map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleLoadSession(item.id)}
                      className={`w-full rounded-xl border px-3.5 py-2.5 text-left text-xs transition ${
                        session?.id === item.id
                          ? "border-cyan-400/50 bg-cyan-500/10"
                          : "border-white/10 bg-slate-800/50 hover:border-white/20"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-white">
                          {item.domain}
                        </span>
                        <span className="capitalize text-cyan-300">
                          {item.mode}
                        </span>
                      </div>
                      <p className="mt-1 text-slate-400">
                        {item.difficulty} •{" "}
                        {item.status === "completed"
                          ? `Score: ${item.overall_score ?? 0}/100`
                          : "In Progress"}
                      </p>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Main Panel: Active Interview or Performance Report */}
        <div className="flex-1 rounded-3xl border border-white/10 bg-slate-900/70 p-6 sm:p-8">
          {error && (
            <div className="mb-5 flex items-start gap-2.5 rounded-2xl border border-rose-400/20 bg-rose-500/10 p-4 text-sm text-rose-300">
              <FiAlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {starting ? (
            <div className="flex min-h-[420px] flex-col items-center justify-center gap-4 text-slate-300">
              <Spinner />
              <p className="text-sm">
                Preparing {difficulty} {mode} interview questions for {domain}...
              </p>
            </div>
          ) : !session ? (
            <div className="flex min-h-[420px] flex-col items-center justify-center rounded-2xl border border-white/10 bg-slate-800/40 p-8 text-center">
              <FiMic className="h-10 w-10 text-cyan-400" />
              <h2 className="mt-4 text-xl font-bold">
                Ready for Your Mock Interview?
              </h2>
              <p className="mt-2 max-w-md text-sm text-slate-400">
                Choose Text, Audio, or Video mode on the left, select your target engineering domain, and practice with real-time AI evaluation.
              </p>
            </div>
          ) : session.status === "completed" ? (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
                    <FiCheckCircle className="h-3.5 w-3.5" />
                    Interview Completed
                  </span>
                  <h2 className="mt-2 text-2xl font-bold">
                    {session.domain} ({session.mode.toUpperCase()} •{" "}
                    {session.difficulty})
                  </h2>
                </div>
                <div className="rounded-2xl border border-cyan-400/30 bg-cyan-500/10 px-5 py-3 text-center">
                  <p className="text-xs uppercase tracking-wider text-cyan-300">
                    Overall Score
                  </p>
                  <p className="text-3xl font-bold text-white">
                    {session.overall_score ?? 0}
                    <span className="text-sm font-normal text-slate-400">
                      /100
                    </span>
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-slate-800/50 p-5">
                <h3 className="text-base font-semibold">Performance Summary</h3>
                <p className="mt-2 text-sm leading-7 text-slate-300">
                  {session.summary_feedback}
                </p>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <div className="rounded-2xl border border-emerald-400/20 bg-emerald-500/5 p-5">
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-emerald-300">
                    Strengths
                  </h3>
                  <ul className="mt-3 space-y-2 text-sm text-slate-300">
                    {(session.strengths || []).map((item) => (
                      <li key={item}>• {item}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-amber-400/20 bg-amber-500/5 p-5">
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-amber-300">
                    Areas to Improve
                  </h3>
                  <ul className="mt-3 space-y-2 text-sm text-slate-300">
                    {(session.weaknesses || []).map((item) => (
                      <li key={item}>• {item}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-semibold">
                  Question-by-Question Feedback
                </h3>
                {(session.feedback_items || []).map((fb) => (
                  <div
                    key={fb.id}
                    className="rounded-2xl border border-white/10 bg-slate-800/50 p-5"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <p className="text-sm font-semibold text-white">
                        Q{fb.question_index + 1}. {fb.question_text}
                      </p>
                      <span className="shrink-0 rounded-full bg-cyan-500/15 px-3 py-1 text-xs font-semibold text-cyan-300">
                        {fb.score}/100
                      </span>
                    </div>
                    <p className="mt-3 rounded-xl bg-slate-900/70 p-3 text-xs text-slate-300">
                      <span className="font-semibold text-slate-200">
                        Your Answer:{" "}
                      </span>
                      {fb.answer_text}
                    </p>
                    <p className="mt-3 text-sm text-slate-300">{fb.feedback}</p>
                    {fb.delivery_metrics?.estimated_wpm && (
                      <p className="mt-2 text-xs text-cyan-300">
                        Delivery: {fb.delivery_metrics.duration_seconds}s •{" "}
                        {fb.delivery_metrics.estimated_wpm} WPM •{" "}
                        {fb.delivery_metrics.filler_word_count ?? 0} filler words
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                    {session.mode.toUpperCase()} MODE • {session.difficulty}
                  </p>
                  <h2 className="text-xl font-bold">{session.domain}</h2>
                </div>
                <div className="flex items-center gap-3">
                  <span className="rounded-full border border-white/10 bg-slate-800 px-3.5 py-1.5 text-xs font-medium text-slate-300">
                    Question {currentQuestionIndex + 1} of{" "}
                    {session.questions?.length || 0}
                  </span>
                  {(session.feedback_items || []).length > 0 && (
                    <button
                      type="button"
                      onClick={handleFinishEarly}
                      disabled={completing}
                      className="rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20"
                    >
                      {completing ? "Finishing..." : "Finish & Generate Report"}
                    </button>
                  )}
                </div>
              </div>

              {currentQuestion && (
                <div className="rounded-2xl border border-cyan-400/20 bg-cyan-500/10 p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
                        Topic: {currentQuestion.topic}
                      </p>
                      <p className="mt-2 text-lg font-semibold leading-7 text-white">
                        {currentQuestion.question}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakQuestion(currentQuestion.question)}
                      title="Read question aloud"
                      className="shrink-0 rounded-full border border-white/15 bg-slate-900/60 p-2.5 text-cyan-300 hover:bg-slate-900"
                    >
                      <FiVolume2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* Audio / Video Controls */}
              {session.mode !== "text" && (
                <div className="rounded-2xl border border-white/10 bg-slate-800/50 p-5 space-y-4">
                  {session.mode === "video" && (
                    <div className="overflow-hidden rounded-2xl border border-white/10 bg-slate-950">
                      <video
                        ref={videoRef}
                        autoPlay
                        muted
                        playsInline
                        className="aspect-video w-full object-cover"
                      />
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {!recording ? (
                        <button
                          type="button"
                          onClick={handleStartRecording}
                          className="inline-flex items-center gap-2 rounded-xl bg-rose-500 px-4 py-2.5 text-xs font-semibold text-white hover:bg-rose-600"
                        >
                          <FiMic className="h-4 w-4" />
                          Start {session.mode === "video" ? "Video" : "Audio"}{" "}
                          Recording
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleStopRecording}
                          className="inline-flex items-center gap-2 rounded-xl border border-rose-400 bg-rose-500/20 px-4 py-2.5 text-xs font-semibold text-rose-200"
                        >
                          <FiSquare className="h-4 w-4" />
                          Stop Recording ({recordedSeconds}s)
                        </button>
                      )}
                      {!speechSupported && (
                        <span className="flex items-center gap-1 text-xs text-amber-300">
                          <FiMicOff className="h-3.5 w-3.5" />
                          Live speech-to-text unavailable; edit transcript manually below.
                        </span>
                      )}
                    </div>
                  </div>

                  {mediaUrl && session.mode === "audio" && (
                    <audio controls src={mediaUrl} className="w-full" />
                  )}
                  {mediaUrl && session.mode === "video" && (
                    <video
                      controls
                      src={mediaUrl}
                      className="max-h-64 w-full rounded-xl"
                    />
                  )}
                </div>
              )}

              <form onSubmit={handleSubmitAnswer} className="space-y-4">
                <div>
                  <label className="mb-2 block text-xs font-medium text-slate-300">
                    {session.mode === "text"
                      ? "Your Response"
                      : "Spoken Transcript (auto-filled when recording; you can also edit or type)"}
                  </label>
                  <textarea
                    rows={6}
                    value={answerText}
                    onChange={(e) => setAnswerText(e.target.value)}
                    placeholder="Write or record your structured answer here (explain trade-offs, complexity, or STAR examples)..."
                    className="w-full rounded-2xl border border-white/10 bg-slate-800/80 p-4 text-sm text-white outline-none focus:border-cyan-400"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 py-3 text-sm font-semibold text-white disabled:opacity-60"
                >
                  {submitting
                    ? "Evaluating Response..."
                    : currentQuestionIndex + 1 >=
                        (session.questions?.length || 0)
                      ? "Submit Final Answer & Generate Report"
                      : "Submit Answer & Next Question"}
                </button>
              </form>

              {/* Show feedback for previously answered questions in this session */}
              {(session.feedback_items || []).length > 0 && (
                <div className="space-y-3 border-t border-white/10 pt-5">
                  <h3 className="text-sm font-semibold text-slate-300">
                    Evaluated So Far
                  </h3>
                  {session.feedback_items.map((fb) => (
                    <div
                      key={fb.id}
                      className="rounded-xl border border-white/10 bg-slate-800/40 p-4 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-white">
                          Q{fb.question_index + 1}: {fb.question_text}
                        </span>
                        <span className="font-semibold text-cyan-300">
                          {fb.score}/100
                        </span>
                      </div>
                      <p className="mt-2 text-slate-300">{fb.feedback}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default MockInterview;
