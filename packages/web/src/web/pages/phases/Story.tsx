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

export default function Story({ room, isHost }: Props) {
  const [step, setStep] = useState(0);
  const { lang, setLang } = useLang();
  const s = t[lang];
  const playerId = sessionStorage.getItem("playerId")!;
  const story = s.story;

  async function handleBegin() {
    await fetch(`/api/rooms/${room.id}/begin-individual`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ playerId }),
    });
  }

  const current = story[step];

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4 py-12"
      style={{ background: "var(--color-bg)" }}
    >
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 60% 40% at 50% 100%, rgba(212,89,10,0.15) 0%, transparent 70%)",
        }}
      />

      <div className="absolute top-4 right-4 z-20">
        <LangToggle lang={lang} setLang={setLang} />
      </div>

      <div className="relative z-10 w-full max-w-lg animate-fade-up">
        <div className="flex justify-center gap-2 mb-8">
          {story.map((_, i) => (
            <div
              key={i}
              className="w-2 h-2 rounded-full transition-all"
              style={{
                background: i <= step ? "var(--color-sand)" : "var(--color-border)",
                transform: i === step ? "scale(1.4)" : "scale(1)",
              }}
            />
          ))}
        </div>

        <div
          key={step}
          className="rounded-2xl p-8 border mb-6 animate-fade-up"
          style={{ background: "var(--color-surface)", borderColor: "var(--color-border)" }}
        >
          <div className="text-5xl mb-4 text-center">{current.icon}</div>
          <h3
            className="text-2xl font-bold text-center mb-6"
            style={{ fontFamily: "var(--font-display)", color: "var(--color-sand)" }}
          >
            {current.title}
          </h3>
          <p
            className="text-base leading-loose text-center whitespace-pre-line"
            style={{ color: "var(--color-text)" }}
          >
            {current.text}
          </p>
        </div>

        {step < story.length - 1 ? (
          <button
            onClick={() => setStep(step + 1)}
            className="w-full py-4 rounded-xl font-bold text-base transition-all hover:scale-[1.02]"
            style={{
              background: "linear-gradient(135deg, var(--color-sand) 0%, var(--color-heat) 100%)",
              color: "#0d0a07",
            }}
          >
            {s.next}
          </button>
        ) : isHost ? (
          <button
            onClick={handleBegin}
            className="w-full py-4 rounded-xl font-bold text-base transition-all hover:scale-[1.02] animate-pulse-glow"
            style={{
              background: "linear-gradient(135deg, var(--color-sand) 0%, var(--color-heat) 100%)",
              color: "#0d0a07",
            }}
          >
            {s.toIndividual}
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
            {s.waitingHostAction}
          </div>
        )}

        {step > 0 && (
          <button
            onClick={() => setStep(step - 1)}
            className="w-full mt-3 py-2 text-sm"
            style={{ color: "var(--color-text-muted)" }}
          >
            {s.back}
          </button>
        )}
      </div>
    </div>
  );
}
