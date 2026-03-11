import type { OpenRPCDocument } from "../../types/openrpc";

export async function fetchOpenRpcDocument(url: string, signal?: AbortSignal): Promise<OpenRPCDocument> {
  const response = await fetch(url, {
    headers: {
      Accept: "application/json"
    },
    signal
  });

  if (!response.ok) {
    throw new Error(`Failed to load OpenRPC spec (${response.status} ${response.statusText})`);
  }

  const json = (await response.json()) as Partial<OpenRPCDocument>;
  if (!json || !Array.isArray(json.methods)) {
    throw new Error("Spec response is not a valid OpenRPC document with a methods array");
  }

  return {
    components: json.components ?? {},
    info: json.info ?? { title: "Untitled OpenRPC spec", version: "unknown" },
    methods: json.methods,
    openrpc: json.openrpc ?? "unknown"
  };
}
