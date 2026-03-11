import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { OpenRPCDocument } from "../types/openrpc";

const DEFAULT_SPEC_URL = "/openrpc.json";
const DEFAULT_RPC_URL = "/rpc/json";
const HISTORY_LIMIT = 20;

export type RecentRequestEntry = {
  endpoint: string;
  id: string;
  methodName: string;
  ok: boolean;
  requestText: string;
  responseText: string;
  timestamp: string;
};

type AppStoreState = {
  isRunning: boolean;
  recentRequests: RecentRequestEntry[];
  requestDrafts: Record<string, string>;
  responseOk: boolean | null;
  responseSource: "network" | "local-validation" | null;
  responseText: string;
  responseTimestamp: string | null;
  rpcUrl: string;
  searchQuery: string;
  selectedMethodName: string | null;
  spec: OpenRPCDocument | null;
  specError: string | null;
  specStatus: "idle" | "loading" | "success" | "error";
  specUrl: string;
  addHistoryEntry: (entry: Omit<RecentRequestEntry, "id">) => void;
  ensureRequestDraft: (methodName: string, template: string) => void;
  restoreHistoryEntry: (entryId: string) => void;
  setRpcUrl: (value: string) => void;
  setRunFinished: (
    ok: boolean,
    responseText: string,
    source: "network" | "local-validation"
  ) => void;
  setRunStarted: () => void;
  setSearchQuery: (value: string) => void;
  setSelectedMethod: (methodName: string | null) => void;
  setSpecError: (message: string) => void;
  setSpecLoading: () => void;
  setSpecSuccess: (spec: OpenRPCDocument) => void;
  setSpecUrl: (value: string) => void;
  updateRequestDraft: (methodName: string, value: string) => void;
};

export const useAppStore = create<AppStoreState>()(
  persist(
    (set, get) => ({
      isRunning: false,
      recentRequests: [],
      requestDrafts: {},
      responseOk: null,
      responseSource: null,
      responseText: "",
      responseTimestamp: null,
      rpcUrl: DEFAULT_RPC_URL,
      searchQuery: "",
      selectedMethodName: null,
      spec: null,
      specError: null,
      specStatus: "idle",
      specUrl: DEFAULT_SPEC_URL,
      addHistoryEntry: (entry) =>
        set((state) => ({
          recentRequests: [
            {
              ...entry,
              id: `${entry.methodName}-${entry.timestamp}`
            },
            ...state.recentRequests
          ].slice(0, HISTORY_LIMIT)
        })),
      ensureRequestDraft: (methodName, template) =>
        set((state) => ({
          requestDrafts: state.requestDrafts[methodName]
            ? state.requestDrafts
            : {
                ...state.requestDrafts,
                [methodName]: template
              }
        })),
      restoreHistoryEntry: (entryId) => {
        const entry = get().recentRequests.find((item) => item.id === entryId);
        if (!entry) {
          return;
        }

        set((state) => ({
          requestDrafts: {
            ...state.requestDrafts,
            [entry.methodName]: entry.requestText
          },
          responseOk: entry.ok,
          responseSource: "network",
          responseText: entry.responseText,
          responseTimestamp: entry.timestamp,
          selectedMethodName: entry.methodName
        }));
      },
      setRpcUrl: (value) => set({ rpcUrl: value }),
      setRunFinished: (ok, responseText, source) =>
        set({
          isRunning: false,
          responseOk: ok,
          responseSource: source,
          responseText,
          responseTimestamp: new Date().toISOString()
        }),
      setRunStarted: () =>
        set({
          isRunning: true
        }),
      setSearchQuery: (value) => set({ searchQuery: value }),
      setSelectedMethod: (methodName) => set({ selectedMethodName: methodName }),
      setSpecError: (message) =>
        set({
          spec: null,
          specError: message,
          specStatus: "error"
        }),
      setSpecLoading: () =>
        set({
          specError: null,
          specStatus: "loading"
        }),
      setSpecSuccess: (spec) =>
        set((state) => ({
          spec,
          specError: null,
          specStatus: "success",
          selectedMethodName:
            state.selectedMethodName && spec.methods.some((method) => method.name === state.selectedMethodName)
              ? state.selectedMethodName
              : null
        })),
      setSpecUrl: (value) => set({ specUrl: value }),
      updateRequestDraft: (methodName, value) =>
        set((state) => ({
          requestDrafts: {
            ...state.requestDrafts,
            [methodName]: value
          }
        }))
    }),
    {
      name: "lxmf-openrpc-explorer-store",
      partialize: (state) => ({
        recentRequests: state.recentRequests,
        requestDrafts: state.requestDrafts,
        rpcUrl: state.rpcUrl,
        selectedMethodName: state.selectedMethodName,
        specUrl: state.specUrl
      }),
      storage: createJSONStorage(() => localStorage)
    }
  )
);
