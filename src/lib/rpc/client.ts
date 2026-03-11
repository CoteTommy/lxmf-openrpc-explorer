import type { JsonRpcRequest, JsonRpcResponse } from "../../types/rpc";

export async function executeJsonRpc(
  endpoint: string,
  request: JsonRpcRequest,
  signal?: AbortSignal
): Promise<JsonRpcResponse> {
  const response = await fetch(endpoint, {
    body: JSON.stringify(request),
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json"
    },
    method: "POST",
    signal
  });

  const rawText = await response.text();
  let json: unknown;

  try {
    json = JSON.parse(rawText);
  } catch {
    throw new Error(
      response.ok
        ? `RPC endpoint returned non-JSON content: ${rawText.slice(0, 180)}`
        : `RPC request failed (${response.status} ${response.statusText})`
    );
  }

  if (!json || typeof json !== "object" || !("jsonrpc" in json)) {
    throw new Error("RPC endpoint returned a payload that is not a JSON-RPC response");
  }

  return json as JsonRpcResponse;
}
