import type { JsonSchema, MethodObject, OpenRPCDocument } from "../../types/openrpc";

function getReferenceSegments(ref: string): string[] {
  return ref.replace(/^#\//, "").split("/").map((segment) => segment.replace(/~1/g, "/").replace(/~0/g, "~"));
}

export function resolveLocalReference(document: OpenRPCDocument, ref: string): unknown {
  if (!ref.startsWith("#/")) {
    return undefined;
  }

  return getReferenceSegments(ref).reduce<unknown>((value, segment) => {
    if (!value || typeof value !== "object") {
      return undefined;
    }

    return (value as Record<string, unknown>)[segment];
  }, document);
}

export function resolveSchema(schema: JsonSchema | undefined, document: OpenRPCDocument, seen = new Set<string>()): JsonSchema | undefined {
  if (!schema) {
    return undefined;
  }

  if (schema.$ref) {
    if (seen.has(schema.$ref)) {
      return { $ref: schema.$ref };
    }

    const referenced = resolveLocalReference(document, schema.$ref);
    if (!referenced || typeof referenced !== "object") {
      return schema;
    }

    seen.add(schema.$ref);
    return resolveSchema(referenced as JsonSchema, document, seen);
  }

  return {
    ...schema,
    properties: schema.properties
      ? Object.fromEntries(
          Object.entries(schema.properties).map(([key, value]) => [key, resolveSchema(value, document, new Set(seen)) ?? value])
        )
      : undefined,
    items: Array.isArray(schema.items)
      ? schema.items.map((item) => resolveSchema(item, document, new Set(seen)) ?? item)
      : resolveSchema(schema.items, document, new Set(seen)),
    additionalProperties:
      schema.additionalProperties && typeof schema.additionalProperties === "object" && !Array.isArray(schema.additionalProperties)
        ? resolveSchema(schema.additionalProperties, document, new Set(seen))
        : schema.additionalProperties,
    oneOf: schema.oneOf?.map((item) => resolveSchema(item, document, new Set(seen)) ?? item),
    anyOf: schema.anyOf?.map((item) => resolveSchema(item, document, new Set(seen)) ?? item),
    allOf: schema.allOf?.map((item) => resolveSchema(item, document, new Set(seen)) ?? item)
  };
}

function mergePropertySchemas(method: MethodObject): JsonSchema {
  return {
    properties: Object.fromEntries(
      method.params.map((param) => [
        param.name,
        param.schema ?? {
          description: param.description,
          title: param.name
        }
      ])
    ),
    required: method.params.filter((param) => param.required).map((param) => param.name),
    title: `${method.name} params`,
    type: "object"
  };
}

export function resolveMethodParamsSchema(method: MethodObject, document: OpenRPCDocument): JsonSchema | undefined {
  return resolveSchema(mergePropertySchemas(method), document);
}

export function resolveMethodResultSchema(method: MethodObject, document: OpenRPCDocument): JsonSchema | undefined {
  return resolveSchema(method.result.schema, document);
}
