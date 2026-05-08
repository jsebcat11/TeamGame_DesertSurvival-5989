import { useState, useEffect, useRef } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { Room, Player } from "../../hooks/useRoom";
import { ITEMS } from "../../data/items";
import { SortableItem } from "../../components/SortableItem";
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

const TIMER_SECONDS = 300;

export default function IndividualPhase({ room, players, me }: Props) {
  const [order, setOrder] = useState<string[]>(() =>
    [...ITEMS.map((i) => i.id)].sort(() => Math.random() - 0.5)
  );
  const [submitted, setSubmitted] = useState(me?.submittedIndividual ?? false);
  const [submitting, setSubmitting] = useState(false);
  const [timeLeft, setTimeLeft] = useState(TIMER_SECONDS);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const { lang, setLang } = useLang();
  const s = t[lang];
  const playerId = sessionStorage.getItem("playerId")!;

  useEffect(() => {
    if (submitted) return;
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current!);
          handleSubmit();
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [submitted]);

  useEffect(() => {
    if (me?.submittedIndividual) setSubmitted(true);
  }, [me?.submittedIndividual]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setOrder((items) => {
        const oldIndex = items.indexOf(active.id as string);
        const newIndex = items.indexOf(over.id as string);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  }

  async function handleSubmit() {
    if (submitted || submitting) return;
    setSubmitting(true);
    if (timerRef.current) clearInterval(timerRef.current);
    await fetch(`/api/rooms/${room.id}/submit-individual`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ playerId, ranking: order }),
    });
    setSubmitted(true);
    setSubmitting(false);
  }

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const isCritical = timeLeft < 60 && !submitted;
  const submittedCount = players.filter((p) => p.submittedIndividual).length;

  return (
    <div className="min-h-screen px-4 py-8" style={{ background: "var(--color-bg)" }}>
      <div className="absolute top-4 right-4 z-20">
        <LangToggle lang={lang} setLang={setLang} />
      </div>

      <div className="max-w-lg mx-auto">
        <div className="flex items-center justify-between mb-6 animate-fade-up">
          <div>
            <div
              className="text-xs tracking-widest uppercase mb-1"
              style={{ color: "var(--color-text-muted)", fontFamily: "var(--font-display)" }}
            >
              {s.phase1}
            </div>
            <h2
              className="text-xl font-bold"
              style={{ fontFamily: "var(--font-display)", color: "var(--color-sand)" }}
            >
              {s.individualRanking}
            </h2>
          </div>

          {!submitted && (
            <div
              className={`text-2xl font-bold px-4 py-2 rounded-lg ${isCritical ? "timer-critical" : ""}`}
              style={{
                fontFamily: "var(--font-display)",
                color: isCritical ? "var(--color-danger-light)" : "var(--color-sand)",
                background: "var(--color-surface)",
                border: `1px solid ${isCritical ? "var(--color-danger)" : "var(--color-border)"}`,
              }}
            >
              {minutes}:{seconds.toString().padStart(2, "0")}
            </div>
          )}
        </div>

        <p
          className="text-sm mb-6 animate-fade-up"
          style={{ color: "var(--color-text-muted)", animationDelay: "0.1s" }}
        >
          {s.dragInstruction}
        </p>

        {submitted ? (
          <div className="animate-fade-up">
            <div
              className="rounded-xl p-6 border text-center mb-6"
              style={{ background: "var(--color-surface)", borderColor: "var(--color-success)" }}
            >
              <div className="text-4xl mb-3">✅</div>
              <p className="font-bold text-lg mb-1" style={{ color: "var(--color-success)" }}>
                {s.submitted}
              </p>
              <p className="text-sm" style={{ color: "var(--color-text-muted)" }}>
                {s.submittedDesc}
              </p>
            </div>

            <div
              className="rounded-xl p-4 border"
              style={{ background: "var(--color-surface)", borderColor: "var(--color-border)" }}
            >
              <p
                className="text-xs font-bold mb-3 uppercase"
                style={{ color: "var(--color-text-muted)", fontFamily: "var(--font-display)" }}
              >
                {s.answerStatus} ({submittedCount}/{players.length})
              </p>
              <div className="space-y-2">
                {players.map((p) => (
                  <div key={p.id} className="flex items-center gap-3" style={{ color: "var(--color-text)" }}>
                    <span
                      className="text-lg"
                      style={{ color: p.submittedIndividual ? "var(--color-success)" : "var(--color-border)" }}
                    >
                      {p.submittedIndividual ? "✓" : "⏳"}
                    </span>
                    <span className="text-sm">{p.name}</span>
                  </div>
                ))}
              </div>
              {submittedCount < players.length && (
                <p
                  className="text-xs mt-3 text-center animate-pulse"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  {s.waitingAll}
                </p>
              )}
            </div>
          </div>
        ) : (
          <>
            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext items={order} strategy={verticalListSortingStrategy}>
                <div className="space-y-2 mb-6 animate-fade-up" style={{ animationDelay: "0.2s" }}>
                  {order.map((id, idx) => {
                    const item = ITEMS.find((i) => i.id === id)!;
                    return <SortableItem key={id} item={item} index={idx} lang={lang} />;
                  })}
                </div>
              </SortableContext>
            </DndContext>

            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="w-full py-4 rounded-xl font-bold text-base transition-all hover:scale-[1.02] active:scale-[0.98] animate-pulse-glow"
              style={{
                background: "linear-gradient(135deg, var(--color-sand) 0%, var(--color-heat) 100%)",
                color: "#0d0a07",
                opacity: submitting ? 0.7 : 1,
              }}
            >
              {submitting ? s.submitting : s.confirm}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
