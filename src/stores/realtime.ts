"use client";

import { create } from "zustand";
import type { Call, TranscriptSegment } from "@/types";

// Realtime-ready store. In production these mutations are driven by WebSocket events:
// call.started / call.updated / call.ended / transcript.updated / transfer.started etc.
type RealtimeEvent =
  | "call.started"
  | "call.updated"
  | "call.ended"
  | "transcript.updated"
  | "booking.created"
  | "transfer.started"
  | "transfer.completed"
  | "notification.created"
  | "provider.status_changed";

interface LiveCallsState {
  calls: Call[];
  lastEvent: RealtimeEvent | null;
  connected: boolean;
  setCalls: (calls: Call[]) => void;
  addTranscript: (callId: string, segment: TranscriptSegment) => void;
  updateCall: (callId: string, patch: Partial<Call>) => void;
  setConnected: (connected: boolean) => void;
  // Adapter for future WebSocket subscription.
  subscribe: (handler: (event: RealtimeEvent, data?: unknown) => void) => () => void;
}

export const useLiveCallsStore = create<LiveCallsState>((set) => ({
  calls: [],
  lastEvent: null,
  connected: false,
  setCalls: (calls) => set({ calls }),
  addTranscript: (callId, segment) =>
    set((s) => ({
      calls: s.calls.map((c) =>
        c.id === callId ? { ...c, transcript: [...c.transcript, segment] } : c
      ),
      lastEvent: "transcript.updated",
    })),
  updateCall: (callId, patch) =>
    set((s) => ({
      calls: s.calls.map((c) => (c.id === callId ? { ...c, ...patch } : c)),
      lastEvent: "call.updated",
    })),
  setConnected: (connected) => set({ connected }),
  subscribe: (_handler) => {
    void _handler;
    // In production: connect via socket; here we just expose the handler for wiring.
    return () => {};
  },
}));

export type { RealtimeEvent };

export const useAIStatusStore = create<{
  operational: boolean;
  activeCalls: number;
  todayCalls: number;
  providerHealth: string;
  setOperational: (v: boolean) => void;
}>((set) => ({
  operational: true,
  activeCalls: 4,
  todayCalls: 382,
  providerHealth: "Excellent",
  setOperational: (operational) => set({ operational }),
}));
