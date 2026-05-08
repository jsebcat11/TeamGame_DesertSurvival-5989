import { useState, useEffect, useCallback, useRef } from "react";

export type Phase = "lobby" | "story" | "individual" | "group_discuss" | "result";

export type Player = {
  id: string;
  name: string;
  submittedIndividual: boolean;
  individualRanking: string | null;
  score: number | null;
  groupScore: number | null;
};

export type Room = {
  id: string;
  hostId: string;
  phase: Phase;
  groupRanking: string | null;
};

type RoomState = {
  room: Room | null;
  players: Player[];
  loading: boolean;
  error: string | null;
};

const POLL_INTERVAL = 2000;

export function useRoom(roomId: string | null, playerId: string | null) {
  const [state, setState] = useState<RoomState>({
    room: null,
    players: [],
    loading: false,
    error: null,
  });
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchRoom = useCallback(async () => {
    if (!roomId) return;
    try {
      const res = await fetch(`/api/rooms/${roomId}`);
      if (!res.ok) throw new Error("Room not found");
      const data = await res.json();
      setState((prev) => ({
        ...prev,
        room: data.room,
        players: data.players,
        loading: false,
        error: null,
      }));
    } catch (e: any) {
      setState((prev) => ({ ...prev, error: e.message, loading: false }));
    }
  }, [roomId]);

  useEffect(() => {
    if (!roomId) return;
    setState((prev) => ({ ...prev, loading: true }));
    fetchRoom();
    intervalRef.current = setInterval(fetchRoom, POLL_INTERVAL);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [roomId, fetchRoom]);

  const isHost = state.room?.hostId === playerId;
  const me = state.players.find((p) => p.id === playerId);

  return { ...state, isHost, me, refetch: fetchRoom };
}
