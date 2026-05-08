import { useState } from "react";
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

export default function GroupDiscuss({ room, players, isHost }: Props) {
  const [order, setOrder] = useState<string[]>(() =>
    [...ITEMS.map((i) => i.id)].sort(() => Math.random() - 0.5)
  );
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState<"group" | "compare">("compare");
  const { lang, setLang } = useLang();
  const s = t[lang];
  const playerId = sessionStorage.getItem("playerId")!;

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
    if (!isHost || submitting) return;
    setSubmitting(true);
    await fetch(`/api/rooms/${room.id}/submit-group`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ playerId, ranking: order }),
    });
    setSubmitted(true);
    setSubmitting(false);
  }

  return (
    <div className="min-h-screen px-4 py-8" style={{ background: "var(--color-bg)" }}>
      <div className="absolute top-4 right-4 z-20">
        <LangToggle lang={lang} setLang={setLang} />
      </div>

      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-6 animate-fade-up">
          <div
            className="text-xs tracking-widest uppercase mb-1"
            style={{ color: "var(--color-text-muted)", fontFamily: "var(--font-display)" }}
          >
            {s.phase2}
          </div>
          <h2
            className="text-2xl font-bold mb-2"
            style={{ fontFamily: "var(--font-display)", color: "var(--color-sand)" }}
          >
            {s.groupTitle}
          </h2>
          <p className="text-sm" style={{ color: "var(--color-text-muted)" }}>
            {s.groupDesc}
          </p>
        </div>

        <div
          className="flex rounded-lg mb-6 p-1 border"
          style={{ background: "var(--color-surface)", borderColor: "var(--color-border)" }}
        >
          {[
            { key: "compare", label: s.memberAnswers },
            { key: "group", label: s.groupAnswer },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className="flex-1 py-2 rounded-md text-sm font-medium transition-all"
              style={{
                background:
                  activeTab === tab.key
                    ? "linear-gradient(135deg, var(--color-sand) 0%, var(--color-heat) 100%)"
                    : "transparent",
                color: activeTab === tab.key ? "#0d0a07" : "var(--color-text-muted)",
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === "compare" ? (
          <div className="animate-fade-up overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr>
                  <th className="text-left pb-3 pr-3" style={{ color: "var(--color-text-muted)" }}>
                    {s.item}
                  </th>
                  {players.map((p) => (
                    <th key={p.id} className="pb-3 px-2 text-center" style={{ color: "var(--color-sand)" }}>
                      {p.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ITEMS.map((item) => {
                  const ranks = players.map((p) => {
                    if (!p.individualRanking) return null;
                    const ranking: string[] = JSON.parse(p.individualRanking);
                    return ranking.indexOf(item.id) + 1;
                  });
                  return (
                    <tr key={item.id} className="border-t" style={{ borderColor: "var(--color-border)" }}>
                      <td className="py-2 pr-3" style={{ color: "var(--color-text)" }}>
                        <div className="flex items-center gap-2">
                          <span>{item.emoji}</span>
                          <span className="hidden sm:inline">{item.name[lang]}</span>
                        </div>
                      </td>
                      {ranks.map((rank, i) => (
                        <td
                          key={i}
                          className="py-2 px-2 text-center font-bold"
                          style={{
                            color:
                              rank && rank <= 4
                                ? "var(--color-success)"
                                : rank && rank >= 10
                                ? "var(--color-danger-light)"
                                : "var(--color-text)",
                          }}
                        >
                          {rank ?? "—"}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="animate-fade-up">
            {submitted ? (
              <div
                className="rounded-xl p-6 border text-center"
                style={{ background: "var(--color-surface)", borderColor: "var(--color-success)" }}
              >
                <div className="text-4xl mb-3">⏳</div>
                <p className="font-bold text-lg mb-1" style={{ color: "var(--color-success)" }}>
                  {s.groupSubmitted}
                </p>
                <p className="text-sm animate-pulse" style={{ color: "var(--color-text-muted)" }}>
                  {s.calculating}
                </p>
              </div>
            ) : isHost ? (
              <>
                <p className="text-sm mb-4" style={{ color: "var(--color-text-muted)" }}>
                  {s.hostGroupDesc}
                </p>
                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                  <SortableContext items={order} strategy={verticalListSortingStrategy}>
                    <div className="space-y-2 mb-6">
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
                  className="w-full py-4 rounded-xl font-bold text-base transition-all hover:scale-[1.02] animate-pulse-glow"
                  style={{
                    background: "linear-gradient(135deg, var(--color-sand) 0%, var(--color-heat) 100%)",
                    color: "#0d0a07",
                    opacity: submitting ? 0.7 : 1,
                  }}
                >
                  {submitting ? s.submitting : s.confirmGroup}
                </button>
              </>
            ) : (
              <div
                className="rounded-xl p-6 border text-center"
                style={{ background: "var(--color-surface)", borderColor: "var(--color-border)" }}
              >
                <p className="text-sm animate-pulse" style={{ color: "var(--color-text-muted)" }}>
                  {s.waitingHostGroup}
                </p>
                <p className="text-xs mt-2" style={{ color: "var(--color-text-muted)" }}>
                  {s.waitingHostGroupSub}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
