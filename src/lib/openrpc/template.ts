import { resolveSchema } from "./ref";
import type { JsonSchema, MethodObject, OpenRPCDocument } from "../../types/openrpc";
import type { JsonRpcRequest } from "../../types/rpc";

function exampleFromSchema(schema: JsonSchema | undefined, document: OpenRPCDocument): unknown {
  const resolved = resolveSchema(schema, document);
  if (!resolved) {
    return null;
  }

  if (resolved.examples?.length) {
    return resolved.examples[0];
  }

  if (resolved.default !== undefined) {
    return resolved.default;
  }

  if (resolved.enum?.length) {
    return resolved.enum[0];
  }

  if (resolved.const !== undefined) {
    return resolved.const;
  }

  if (resolved.oneOf?.length) {
    return exampleFromSchema(resolved.oneOf[0], document);
  }

  if (resolved.anyOf?.length) {
    return exampleFromSchema(resolved.anyOf[0], document);
  }

  const type = Array.isArray(resolved.type) ? resolved.type[0] : resolved.type;

  switch (type) {
    case "string":
      return resolved.format === "uri" ? "https://example.invalid" : "";
    case "integer":
    case "number":
      return 0;
    case "boolean":
      return false;
    case "array":
      return resolved.items ? [exampleFromSchema(Array.isArray(resolved.items) ? resolved.items[0] : resolved.items, document)] : [];
    case "object":
      return Object.fromEntries(
        Object.entries(resolved.properties ?? {}).map(([key, value]) => [key, exampleFromSchema(value, document)])
      );
    case "null":
      return null;
    default:
      return null;
  }
}

function buildMethodParams(method: MethodObject, document: OpenRPCDocument): JsonRpcRequest["params"] {
  if (method.paramStructure === "by-position") {
    return method.params.map((param) => exampleFromSchema(param.schema, document));
  }

  return Object.fromEntries(
    method.params.map((param) => [param.name, exampleFromSchema(param.schema, document)])
  );
}

export function generateRequestTemplate(method: MethodObject, document: OpenRPCDocument): string {
  const template: JsonRpcRequest = {
    id: method.name,
    jsonrpc: "2.0",
    method: method.name,
    params: buildMethodParams(method, document)
  };

  return JSON.stringify(template, null, 2);
}
