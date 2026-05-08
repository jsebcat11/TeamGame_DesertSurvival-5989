import { useState } from "react";
import { Room, Player } from "../../hooks/useRoom";
import { ITEMS, getScoreLabel } from "../../data/items";
import { useLang } from "../../hooks/useLang";
import { t } from "../../data/i18n";
import { LangToggle } from "../../components/LangToggle";

type Props = {
  room: Room;
  players: Player[];
  isHost: boolean;
  playerId: string;
  me: Player;
};

export default function Result({ room, players, me }: Props) {
  const [activeTab, setActiveTab] = useState<"individual" | "group" | "expert">("individual");
  const { lang, setLang } = useLang();
  const s = t[lang];

  const groupRanking: string[] = room.groupRanking ? JSON.parse(room.groupRanking) : [];
  const myRanking: string[] = me?.individualRanking ? JSON.parse(me.individualRanking) : [];
  const myScore = me?.score ?? 0;
  const groupScore = me?.groupScore ?? 0;
  const myLabel = getScoreLabel(myScore, lang);
  const groupLabel = getScoreLabel(groupScore, lang);

  const ranked = [...players]
    .filter((p) => p.score !== null)
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0));

  const DiffBadge = ({ diff }: { diff: number }) => (
    <div
      className="text-xs font-bold px-2 py-1 rounded flex-shrink-0"
      style={{
        background:
          diff === 0 ? "rgba(39,174,96,0.2)" : diff <= 2 ? "rgba(200,150,62,0.2)" : "rgba(192,57,43,0.2)",
        color:
          diff === 0 ? "var(--color-success)" : diff <= 2 ? "var(--color-sand)" : "var(--color-danger-light)",
        border: `1px solid ${diff === 0 ? "var(--color-success)" : diff <= 2 ? "var(--color-sand)" : "var(--color-danger-light)"}`,
      }}
    >
      {diff === 0 ? "✓" : `±${diff}`}
    </div>
  );

  return (
    <div className="min-h-screen px-4 py-8" style={{ background: "var(--color-bg)" }}>
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background: "radial-gradient(ellipse 80% 40% at 50% 0%, rgba(200,150,62,0.1) 0%, transparent 60%)",
        }}
      />

      <div className="absolute top-4 right-4 z-20">
        <LangToggle lang={lang} setLang={setLang} />
      </div>

      <div className="relative z-10 max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8 animate-fade-up">
          <div className="text-5xl mb-3">🏆</div>
          <h2
            className="text-3xl font-bold mb-2"
            style={{
              fontFamily: "var(--font-display)",
              background: "linear-gradient(135deg, var(--color-sand-pale) 0%, var(--color-sand) 60%, var(--color-heat) 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            {s.resultTitle}
          </h2>
          <p className="text-sm" style={{ color: "var(--color-text-muted)" }}>{s.resultSub}</p>
        </div>

        {/* Score cards */}
        <div className="grid grid-cols-2 gap-4 mb-6 animate-fade-up" style={{ animationDelay: "0.1s" }}>
          <div
            className="rounded-xl p-5 border text-center"
            style={{ background: "var(--color-surface)", borderColor: "var(--color-sand)" }}
          >
            <div className="text-xs mb-1 uppercase tracking-wider" style={{ color: "var(--color-text-muted)", fontFamily: "var(--font-display)" }}>
              {s.individualScore}
            </div>
            <div className="text-4xl font-bold mb-1" style={{ fontFamily: "var(--font-display)", color: "var(--color-sand)" }}>
              {myScore}<span className="text-lg">/100</span>
            </div>
            <div className="text-xs" style={{ color: myLabel.color }}>{myLabel.label}</div>
          </div>

          <div
            className="rounded-xl p-5 border text-center"
            style={{ background: "var(--color-surface)", borderColor: "var(--color-heat)" }}
          >
            <div className="text-xs mb-1 uppercase tracking-wider" style={{ color: "var(--color-text-muted)", fontFamily: "var(--font-display)" }}>
              {s.groupScore}
            </div>
            <div className="text-4xl font-bold mb-1" style={{ fontFamily: "var(--font-display)", color: "var(--color-heat)" }}>
              {groupScore}<span className="text-lg">/100</span>
            </div>
            <div className="text-xs" style={{ color: groupLabel.color }}>{groupLabel.label}</div>
          </div>
        </div>

        {/* Comparison banner */}
        {groupScore > myScore ? (
          <div className="rounded-lg px-4 py-3 mb-6 text-sm text-center border animate-fade-up"
            style={{ background: "rgba(39,174,96,0.1)", borderColor: "var(--color-success)", color: "var(--color-success)", animationDelay: "0.15s" }}>
            {s.groupWon}
          </div>
        ) : groupScore < myScore ? (
          <div className="rounded-lg px-4 py-3 mb-6 text-sm text-center border animate-fade-up"
            style={{ background: "rgba(192,57,43,0.1)", borderColor: "var(--color-danger)", color: "var(--color-danger-light)", animationDelay: "0.15s" }}>
            {s.individualWon}
          </div>
        ) : (
          <div className="rounded-lg px-4 py-3 mb-6 text-sm text-center border animate-fade-up"
            style={{ background: "rgba(200,150,62,0.1)", borderColor: "var(--color-sand)", color: "var(--color-sand)", animationDelay: "0.15s" }}>
            {s.tied}
          </div>
        )}

        {/* Tabs */}
        <div
          className="flex rounded-lg mb-6 p-1 border"
          style={{ background: "var(--color-surface)", borderColor: "var(--color-border)" }}
        >
          {[
            { key: "individual", label: s.individualTab },
            { key: "group", label: s.groupTab },
            { key: "expert", label: s.expertTab },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className="flex-1 py-2 rounded-md text-xs font-medium transition-all"
              style={{
                background: activeTab === tab.key
                  ? "linear-gradient(135deg, var(--color-sand) 0%, var(--color-heat) 100%)"
                  : "transparent",
                color: activeTab === tab.key ? "#0d0a07" : "var(--color-text-muted)",
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === "individual" && (
          <div className="animate-fade-up">
            <p className="text-xs mb-4" style={{ color: "var(--color-text-muted)" }}>{s.vsExpert}</p>
            <div className="space-y-2">
              {myRanking.map((id, idx) => {
                const item = ITEMS.find((i) => i.id === id)!;
                const diff = Math.abs(item.expertRank - 1 - idx);
                return (
                  <div key={id} className="flex items-center gap-3 px-4 py-3 rounded-lg border"
                    style={{ background: "var(--color-surface)", borderColor: "var(--color-border)" }}>
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
                      style={{ background: "var(--color-surface-2)", color: "var(--color-sand)", fontFamily: "var(--font-display)", border: "1px solid var(--color-border)" }}>
                      {idx + 1}
                    </div>
                    <span className="text-xl flex-shrink-0">{item.emoji}</span>
                    <span className="flex-1 text-sm" style={{ color: "var(--color-text)" }}>{item.name[lang]}</span>
                    <span className="text-xs flex-shrink-0" style={{ color: "var(--color-text-muted)" }}>
                      {s.expertRank} {item.expertRank}
                    </span>
                    <DiffBadge diff={diff} />
                  </div>
                );
              })}
            </div>

            {/* Leaderboard */}
            <div className="mt-6 rounded-xl p-4 border" style={{ background: "var(--color-surface)", borderColor: "var(--color-border)" }}>
              <p className="text-xs font-bold mb-3 uppercase" style={{ color: "var(--color-text-muted)", fontFamily: "var(--font-display)" }}>
                {s.leaderboard}
              </p>
              {ranked.map((p, i) => (
                <div key={p.id} className="flex items-center gap-3 py-2"
                  style={{ borderBottom: i < ranked.length - 1 ? "1px solid var(--color-border)" : "none" }}>
                  <span className="text-sm font-bold w-6"
                    style={{ color: i === 0 ? "#FFD700" : i === 1 ? "#C0C0C0" : i === 2 ? "#CD7F32" : "var(--color-text-muted)", fontFamily: "var(--font-display)" }}>
                    {i + 1}
                  </span>
                  <span className="flex-1 text-sm" style={{ color: "var(--color-text)" }}>
                    {p.name}
                    {p.id === me?.id && <span className="ml-2 text-xs" style={{ color: "var(--color-sand)" }}>{s.you}</span>}
                  </span>
                  <span className="font-bold text-sm" style={{ color: "var(--color-sand)", fontFamily: "var(--font-display)" }}>
                    {p.score}/100
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "group" && (
          <div className="animate-fade-up">
            <p className="text-xs mb-4" style={{ color: "var(--color-text-muted)" }}>
              {s.groupVsExpert} ({s.groupScore}: {groupScore}/100)
            </p>
            <div className="space-y-2">
              {groupRanking.map((id, idx) => {
                const item = ITEMS.find((i) => i.id === id)!;
                const diff = Math.abs(item.expertRank - 1 - idx);
                return (
                  <div key={id} className="flex items-center gap-3 px-4 py-3 rounded-lg border"
                    style={{ background: "var(--color-surface)", borderColor: "var(--color-border)" }}>
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
                      style={{ background: "var(--color-surface-2)", color: "var(--color-heat)", fontFamily: "var(--font-display)", border: "1px solid var(--color-border)" }}>
                      {idx + 1}
                    </div>
                    <span className="text-xl flex-shrink-0">{item.emoji}</span>
                    <span className="flex-1 text-sm" style={{ color: "var(--color-text)" }}>{item.name[lang]}</span>
                    <span className="text-xs flex-shrink-0" style={{ color: "var(--color-text-muted)" }}>
                      {s.expertRank} {item.expertRank}
                    </span>
                    <DiffBadge diff={diff} />
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === "expert" && (
          <div className="animate-fade-up space-y-3">
            <p className="text-xs mb-4" style={{ color: "var(--color-text-muted)" }}>{s.expertAnswers}</p>
            {ITEMS.slice().sort((a, b) => a.expertRank - b.expertRank).map((item) => (
              <div key={item.id} className="rounded-xl p-4 border" style={{ background: "var(--color-surface)", borderColor: "var(--color-border)" }}>
                <div className="flex items-center gap-3 mb-2">
                  <div
                    className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                    style={{
                      background: item.expertRank <= 4 ? "rgba(39,174,96,0.2)" : item.expertRank >= 10 ? "rgba(192,57,43,0.2)" : "rgba(200,150,62,0.2)",
                      color: item.expertRank <= 4 ? "var(--color-success)" : item.expertRank >= 10 ? "var(--color-danger-light)" : "var(--color-sand)",
                      border: `1px solid ${item.expertRank <= 4 ? "var(--color-success)" : item.expertRank >= 10 ? "var(--color-danger)" : "var(--color-sand)"}`,
                      fontFamily: "var(--font-display)",
                    }}
                  >
                    {item.expertRank}
                  </div>
                  <span className="text-xl">{item.emoji}</span>
                  <span className="font-bold text-sm" style={{ color: "var(--color-text)" }}>{item.name[lang]}</span>
                </div>
                <p className="text-xs leading-relaxed pl-10" style={{ color: "var(--color-text-muted)" }}>
                  {item.reason[lang]}
                </p>
              </div>
            ))}
          </div>
        )}

        <div className="mt-8 text-center animate-fade-up">
          <a
            href="/"
            className="inline-block px-8 py-3 rounded-xl font-bold text-sm transition-all hover:scale-[1.02]"
            style={{ background: "linear-gradient(135deg, var(--color-sand) 0%, var(--color-heat) 100%)", color: "#0d0a07" }}
          >
            {s.playAgain}
          </a>
        </div>
      </div>
    </div>
  );
}
