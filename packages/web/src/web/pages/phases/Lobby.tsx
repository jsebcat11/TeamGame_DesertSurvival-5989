import { useState } from "react";
import { Room, Player } from "../../hooks/useRoom";
import { useLang } from "../../hooks/useLang";
import { t } from "../../data/i18n";
import { LangToggle } from "../../components/LangToggle";

type Props = {
  room: Room;
  players: Player[];
  isHost: boolean;
  playerId: string;
};

export default function Lobby({ room, players, isHost }: Props) {
  const [starting, setStarting] = useState(false);
  const { lang, setLang } = useLang();
  const s = t[lang];
  const playerId = sessionStorage.getItem("playerId")!;

  async function handleStart() {
    setStarting(true);
    await fetch(`/api/rooms/${room.id}/start`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ playerId }),
    });
  }

  const shareUrl = `${window.location.origin}/room/${room.id}`;

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4 py-12"
      style={{ background: "var(--color-bg)" }}
    >
      <div className="absolute top-4 right-4 z-20">
        <LangToggle lang={lang} setLang={setLang} />
      </div>

      <div className="w-full max-w-md animate-fade-up">
        <div className="text-center mb-8">
          <div
            className="text-xs tracking-widest uppercase mb-2"
            style={{ color: "var(--color-text-muted)", fontFamily: "var(--font-display)" }}
          >
            {s.waitingRoom}
          </div>
          <h2
            className="text-3xl font-bold mb-1"
            style={{ fontFamily: "var(--font-display)", color: "var(--color-sand)" }}
          >
            {room.id}
          </h2>
          <p className="text-sm" style={{ color: "var(--color-text-muted)" }}>
            {s.shareCode}
          </p>
        </div>

        <div
          className="rounded-xl p-4 mb-6 border"
          style={{ background: "var(--color-surface)", borderColor: "var(--color-sand)" }}
        >
          <div
            className="text-center text-4xl font-bold tracking-[0.3em] mb-3"
            style={{ fontFamily: "var(--font-display)", color: "var(--color-sand-pale)" }}
          >
            {room.id}
          </div>
          <button
            onClick={() => navigator.clipboard.writeText(shareUrl)}
            className="w-full py-2 rounded-lg text-xs transition-all hover:opacity-80"
            style={{
              background: "var(--color-surface-2)",
              color: "var(--color-text-muted)",
              border: "1px solid var(--color-border)",
            }}
          >
            {s.copyUrl}: {shareUrl}
          </button>
        </div>

        <div
          className="rounded-xl p-4 mb-6 border"
          style={{ background: "var(--color-surface)", borderColor: "var(--color-border)" }}
        >
          <p
            className="text-xs font-bold mb-3 uppercase tracking-wider"
            style={{ color: "var(--color-text-muted)", fontFamily: "var(--font-display)" }}
          >
            {s.participants} ({players.length})
          </p>
          <div className="space-y-2">
            {players.map((p) => (
              <div
                key={p.id}
                className="flex items-center gap-3 px-3 py-2 rounded-lg"
                style={{ background: "var(--color-surface-2)" }}
              >
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
                  style={{ background: "var(--color-sand)", color: "#0d0a07" }}
                >
                  {p.name[0]}
                </div>
                <span className="text-sm" style={{ color: "var(--color-text)" }}>
                  {p.name}
                </span>
                {p.id === room.hostId && (
                  <span
                    className="ml-auto text-xs px-2 py-0.5 rounded"
                    style={{
                      background: "rgba(200,150,62,0.15)",
                      color: "var(--color-sand)",
                      border: "1px solid var(--color-sand)",
                    }}
                  >
                    {s.host}
                  </span>
                )}
              </div>
            ))}
          </div>
          {players.length < 2 && (
            <p className="text-xs mt-3 text-center" style={{ color: "var(--color-text-muted)" }}>
              {s.soloNote}
            </p>
          )}
        </div>

        {isHost ? (
          <button
            onClick={handleStart}
            disabled={starting}
            className="w-full py-4 rounded-xl font-bold text-base transition-all hover:scale-[1.02] active:scale-[0.98] animate-pulse-glow"
            style={{
              background: "linear-gradient(135deg, var(--color-sand) 0%, var(--color-heat) 100%)",
              color: "#0d0a07",
              opacity: starting ? 0.7 : 1,
            }}
          >
            {starting ? s.starting : s.startGame}
          </button>
        ) : (
          <div
            className="text-center py-4 rounded-xl text-sm"
            style={{
              background: "var(--color-surface)",
              border: "1px solid var(--color-border)",
              color: "var(--color-text-muted)",
            }}
          >
            {s.waitingHost}
          </div>
        )}
      </div>
    </div>
  );
}
