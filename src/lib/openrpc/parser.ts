import type { MethodObject, OpenRPCDocument } from "../../types/openrpc";

export type MethodIndexEntry = MethodObject & {
  lowerSearchText: string;
};

export function buildMethodIndex(spec: OpenRPCDocument | null, searchQuery: string) {
  const all = (spec?.methods ?? [])
    .map((method) => ({
      ...method,
      lowerSearchText: [method.name, method.summary, method.description].filter(Boolean).join(" ").toLowerCase()
    }))
    .sort((left, right) => left.name.localeCompare(right.name));

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filtered = normalizedQuery
    ? all.filter((method) => method.lowerSearchText.includes(normalizedQuery))
    : all;

  return { all, filtered };
}
