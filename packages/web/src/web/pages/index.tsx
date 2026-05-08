import { useState } from "react";
import { useLocation } from "wouter";
import { useLang } from "../hooks/useLang";
import { t } from "../data/i18n";
import { LangToggle } from "../components/LangToggle";

export default function Home() {
  const [, navigate] = useLocation();
  const { lang, setLang } = useLang();
  const s = t[lang];
  const [mode, setMode] = useState<"create" | "join" | null>(null);
  const [hostName, setHostName] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const [playerName, setPlayerName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleCreate() {
    if (!hostName.trim()) return setError(s.enterName);
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hostName: hostName.trim() }),
      });
      const data = await res.json();
      sessionStorage.setItem("playerId", data.playerId);
      sessionStorage.setItem("playerName", hostName.trim());
      navigate(`/room/${data.roomId}`);
    } catch {
      setError(s.errorOccurred);
    } finally {
      setLoading(false);
    }
  }

  async function handleJoin() {
    if (!playerName.trim()) return setError(s.enterName);
    if (!roomCode.trim()) return setError(s.enterCode);
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/rooms/${roomCode.toUpperCase()}/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ playerName: playerName.trim() }),
      });
      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error || "Failed to join");
      }
      const data = await res.json();
      sessionStorage.setItem("playerId", data.playerId);
      sessionStorage.setItem("playerName", playerName.trim());
      navigate(`/room/${roomCode.toUpperCase()}`);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4 relative overflow-hidden"
      style={{ background: "var(--color-bg)" }}
    >
      {/* Background */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 80% 50% at 50% 80%, rgba(212,89,10,0.12) 0%, transparent 70%)",
        }}
      />
      <div
        className="absolute top-12 right-12 w-32 h-32 rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(circle, rgba(232,185,106,0.25) 0%, rgba(212,89,10,0.1) 60%, transparent 100%)",
          filter: "blur(8px)",
        }}
      />

      {/* Lang toggle — top right */}
      <div className="absolute top-4 right-4 z-20">
        <LangToggle lang={lang} setLang={setLang} />
      </div>

      <div className="relative z-10 w-full max-w-md animate-fade-up">
        {/* Title */}
        <div className="text-center mb-10">
          <div
            className="text-sm tracking-widest mb-3 uppercase"
            style={{ color: "var(--color-sand)", fontFamily: "var(--font-display)" }}
          >
            {s.tagline}
          </div>
          <h1
            className="text-4xl md:text-5xl font-bold mb-3 leading-tight"
            style={{
              fontFamily: "var(--font-display)",
              background:
                "linear-gradient(135deg, var(--color-sand-pale) 0%, var(--color-sand) 60%, var(--color-heat) 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            {lang === "ja" ? "砂漠からの脱出" : "Desert Escape"}
          </h1>
          <p
            className="text-sm leading-relaxed whitespace-pre-line"
            style={{ color: "var(--color-text-muted)" }}
          >
            {s.subtitle}
          </p>
        </div>

        {/* Main card */}
        <div
          className="rounded-2xl p-6 border"
          style={{ background: "var(--color-surface)", borderColor: "var(--color-border)" }}
        >
          {!mode ? (
            <div className="flex flex-col gap-4">
              <button
                onClick={() => setMode("create")}
                className="w-full py-4 rounded-xl font-bold text-base transition-all hover:scale-[1.02] active:scale-[0.98] animate-pulse-glow"
                style={{
                  background:
                    "linear-gradient(135deg, var(--color-sand) 0%, var(--color-heat) 100%)",
                  color: "#0d0a07",
                }}
              >
                {s.createGame}
              </button>
              <button
                onClick={() => setMode("join")}
                className="w-full py-4 rounded-xl font-bold text-base transition-all hover:scale-[1.02] active:scale-[0.98]"
                style={{
                  background: "var(--color-surface-2)",
                  color: "var(--color-sand)",
                  border: "1px solid var(--color-sand)",
                }}
              >
                {s.joinGame}
              </button>
            </div>
          ) : mode === "create" ? (
            <div className="flex flex-col gap-4">
              <div>
                <label className="block text-sm mb-2" style={{ color: "var(--color-text-muted)" }}>
                  {s.yourName}
                </label>
                <input
                  className="w-full px-4 py-3 rounded-lg text-sm outline-none transition-all"
                  style={{
                    background: "var(--color-surface-2)",
                    border: "1px solid var(--color-border)",
                    color: "var(--color-text)",
                  }}
                  placeholder={s.namePlaceholder}
                  value={hostName}
                  onChange={(e) => setHostName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleCreate()}
                  autoFocus
                />
              </div>
              {error && <p className="text-sm" style={{ color: "var(--color-danger-light)" }}>{error}</p>}
              <button
                onClick={handleCreate}
                disabled={loading}
                className="w-full py-4 rounded-xl font-bold text-base transition-all hover:scale-[1.02]"
                style={{
                  background:
                    "linear-gradient(135deg, var(--color-sand) 0%, var(--color-heat) 100%)",
                  color: "#0d0a07",
                  opacity: loading ? 0.7 : 1,
                }}
              >
                {loading ? s.creating : s.createRoom}
              </button>
              <button onClick={() => { setMode(null); setError(""); }} className="text-sm" style={{ color: "var(--color-text-muted)" }}>
                {s.back}
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              <div>
                <label className="block text-sm mb-2" style={{ color: "var(--color-text-muted)" }}>
                  {s.yourName}
                </label>
                <input
                  className="w-full px-4 py-3 rounded-lg text-sm outline-none"
                  style={{
                    background: "var(--color-surface-2)",
                    border: "1px solid var(--color-border)",
                    color: "var(--color-text)",
                  }}
                  placeholder={s.joinNamePlaceholder}
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  autoFocus
                />
              </div>
              <div>
                <label className="block text-sm mb-2" style={{ color: "var(--color-text-muted)" }}>
                  {s.roomCode}
                </label>
                <input
                  className="w-full px-4 py-3 rounded-lg text-sm outline-none uppercase tracking-widest font-bold"
                  style={{
                    background: "var(--color-surface-2)",
                    border: "1px solid var(--color-border)",
                    color: "var(--color-sand)",
                    fontFamily: "var(--font-display)",
                  }}
                  placeholder="XXXXXX"
                  value={roomCode}
                  onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                  maxLength={6}
                  onKeyDown={(e) => e.key === "Enter" && handleJoin()}
                />
              </div>
              {error && <p className="text-sm" style={{ color: "var(--color-danger-light)" }}>{error}</p>}
              <button
                onClick={handleJoin}
                disabled={loading}
                className="w-full py-4 rounded-xl font-bold text-base transition-all hover:scale-[1.02]"
                style={{
                  background:
                    "linear-gradient(135deg, var(--color-sand) 0%, var(--color-heat) 100%)",
                  color: "#0d0a07",
                  opacity: loading ? 0.7 : 1,
                }}
              >
                {loading ? s.joining : s.join}
              </button>
              <button onClick={() => { setMode(null); setError(""); }} className="text-sm" style={{ color: "var(--color-text-muted)" }}>
                {s.back}
              </button>
            </div>
          )}
        </div>

        {/* How to play */}
        <div
          className="mt-6 rounded-xl p-4 border"
          style={{ background: "rgba(26,18,8,0.5)", borderColor: "var(--color-border)" }}
        >
          <p
            className="text-xs font-bold mb-2"
            style={{ color: "var(--color-sand)", fontFamily: "var(--font-display)" }}
          >
            {s.howToPlay}
          </p>
          <ol className="text-xs space-y-1" style={{ color: "var(--color-text-muted)" }}>
            {s.howToSteps.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
