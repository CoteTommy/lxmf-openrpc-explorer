export type JsonRpcId = string | number | null;

export type JsonRpcRequest = {
  id: JsonRpcId;
  jsonrpc: "2.0";
  method: string;
  params?: Record<string, unknown> | unknown[];
};

export type JsonRpcSuccessResponse = {
  id: JsonRpcId;
  jsonrpc: "2.0";
  result: unknown;
};

export type JsonRpcError = {
  code: number;
  data?: unknown;
  message: string;
};

export type JsonRpcErrorResponse = {
  error: JsonRpcError;
  id: JsonRpcId;
  jsonrpc: "2.0";
};

export type JsonRpcResponse = JsonRpcSuccessResponse | JsonRpcErrorResponse;
