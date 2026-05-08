import { useParams } from "wouter";
import { useEffect, useState } from "react";
import { useRoom } from "../hooks/useRoom";
import { useLang } from "../hooks/useLang";
import { t } from "../data/i18n";
import Lobby from "./phases/Lobby";
import Story from "./phases/Story";
import IndividualPhase from "./phases/IndividualPhase";
import GroupDiscuss from "./phases/GroupDiscuss";
import Result from "./phases/Result";

export default function RoomPage() {
  const params = useParams<{ roomId: string }>();
  const roomId = params.roomId.toUpperCase();
  const [playerId, setPlayerId] = useState<string | null>(null);
  const { lang } = useLang();
  const s = t[lang];

  useEffect(() => {
    const stored = sessionStorage.getItem("playerId");
    setPlayerId(stored);
  }, []);

  const { room, players, loading, error, isHost, me } = useRoom(roomId, playerId);

  if (!playerId) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--color-bg)", color: "var(--color-text-muted)" }}>
        <div className="text-center">
          <p className="mb-4">{s.sessionNotFound}</p>
          <a href="/" style={{ color: "var(--color-sand)" }}>{s.goHome}</a>
        </div>
      </div>
    );
  }

  if (loading && !room) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--color-bg)" }}>
        <div className="text-center animate-fade-up">
          <div className="text-4xl mb-4" style={{ fontFamily: "var(--font-display)", color: "var(--color-sand)" }}>☀</div>
          <p style={{ color: "var(--color-text-muted)" }}>{s.loading}</p>
        </div>
      </div>
    );
  }

  if (error || !room) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--color-bg)", color: "var(--color-danger-light)" }}>
        <div className="text-center">
          <p className="mb-4">{error || s.sessionNotFound}</p>
          <a href="/" style={{ color: "var(--color-sand)" }}>{s.goHome}</a>
        </div>
      </div>
    );
  }

  const phase = room.phase;

  return (
    <>
      {phase === "lobby" && <Lobby room={room} players={players} isHost={isHost} playerId={playerId!} />}
      {phase === "story" && <Story room={room} players={players} isHost={isHost} playerId={playerId!} />}
      {phase === "individual" && <IndividualPhase room={room} players={players} isHost={isHost} playerId={playerId!} me={me!} />}
      {phase === "group_discuss" && <GroupDiscuss room={room} players={players} isHost={isHost} playerId={playerId!} me={me!} />}
      {phase === "result" && <Result room={room} players={players} isHost={isHost} playerId={playerId!} me={me!} />}
    </>
  );
}
