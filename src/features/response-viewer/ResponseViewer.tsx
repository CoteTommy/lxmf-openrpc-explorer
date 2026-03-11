import { Suspense, lazy } from "react";
import { Panel } from "../../components/Panel";

const JsonCodeEditor = lazy(async () => {
  const module = await import("../../components/JsonCodeEditor");
  return { default: module.JsonCodeEditor };
});

type ResponseViewerProps = {
  isRunning: boolean;
  responseOk: boolean | null;
  responseSource: "network" | "local-validation" | null;
  responseText: string;
  responseTimestamp: string | null;
};

export function ResponseViewer({
  isRunning,
  responseOk,
  responseSource,
  responseText,
  responseTimestamp
}: ResponseViewerProps) {
  return (
    <Panel className="editor-panel" title="Response">
      <div className="editor-meta">
        <span>
          {isRunning
            ? "Running request…"
            : responseTimestamp
              ? `Updated ${new Date(responseTimestamp).toLocaleTimeString()}`
              : "No response yet"}
        </span>
        {responseOk === null ? null : (
          <span className={`response-badge ${responseOk ? "ok" : "error"}`}>
            {responseOk ? "Success" : responseSource === "local-validation" ? "Invalid Request" : "Error"}
          </span>
        )}
      </div>
      <Suspense fallback={<div className="editor-loading">Loading response viewer…</div>}>
        <JsonCodeEditor editable={false} value={responseText || "{\n  \"status\": \"idle\"\n}"} />
      </Suspense>
    </Panel>
  );
}
