import { useMemo, useState } from "react";
import { Panel } from "../../components/Panel";
import { resolveMethodResultSchema, resolveMethodParamsSchema } from "../../lib/openrpc/ref";
import type { MethodIndexEntry } from "../../lib/openrpc/parser";
import type { OpenRPCDocument } from "../../types/openrpc";

type SchemaPanelProps = {
  method: MethodIndexEntry | null;
  spec: OpenRPCDocument | null;
};

export function SchemaPanel({ method, spec }: SchemaPanelProps) {
  const [activeTab, setActiveTab] = useState<"params" | "result">("params");

  const paramsSchema = useMemo(() => {
    if (!method || !spec) {
      return null;
    }

    return resolveMethodParamsSchema(method, spec);
  }, [method, spec]);

  const resultSchema = useMemo(() => {
    if (!method || !spec) {
      return null;
    }

    return resolveMethodResultSchema(method, spec);
  }, [method, spec]);

  const displayValue = activeTab === "params" ? paramsSchema : resultSchema;

  return (
    <Panel
      className="schema-panel"
      title="Schema Reference"
      actions={
        <div className="tab-row">
          <button
            className={activeTab === "params" ? "active" : ""}
            type="button"
            onClick={() => setActiveTab("params")}
          >
            Params
          </button>
          <button
            className={activeTab === "result" ? "active" : ""}
            type="button"
            onClick={() => setActiveTab("result")}
          >
            Result
          </button>
        </div>
      }
    >
      {!method ? (
        <div className="empty-state compact">
          <p>Choose a method to inspect resolved schema details.</p>
        </div>
      ) : (
        <pre className="schema-preview">{JSON.stringify(displayValue ?? {}, null, 2)}</pre>
      )}
    </Panel>
  );
}
