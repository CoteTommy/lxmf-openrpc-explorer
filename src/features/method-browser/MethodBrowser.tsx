import { Panel } from "../../components/Panel";
import type { MethodIndexEntry } from "../../lib/openrpc/parser";

type MethodBrowserProps = {
  methods: MethodIndexEntry[];
  onClearSelection: () => void;
  onMethodSelect: (methodName: string) => void;
  searchQuery: string;
  selectedMethodName: string | null;
  specError: string | null;
  specStatus: "idle" | "loading" | "success" | "error";
};

export function MethodBrowser({
  methods,
  onClearSelection,
  onMethodSelect,
  searchQuery,
  selectedMethodName,
  specError,
  specStatus
}: MethodBrowserProps) {
  return (
    <Panel
      title="Methods"
      actions={
        <button className="button button-ghost" type="button" onClick={onClearSelection}>
          Clear
        </button>
      }
    >
      {specStatus === "loading" ? <p className="status-copy">Loading OpenRPC spec…</p> : null}
      {specStatus === "error" ? <p className="status-copy error-copy">{specError}</p> : null}
      {specStatus === "success" && methods.length === 0 ? (
        <div className="empty-state compact">
          <p>{searchQuery ? "No methods match the current search." : "No methods in spec."}</p>
        </div>
      ) : null}

      <ul className="method-list">
        {methods.map((method) => (
          <li key={method.name}>
            <button
              className={method.name === selectedMethodName ? "selected" : ""}
              type="button"
              onClick={() => onMethodSelect(method.name)}
            >
              <strong>{method.name}</strong>
              <span>{method.summary ?? method.description ?? "No summary available"}</span>
            </button>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
