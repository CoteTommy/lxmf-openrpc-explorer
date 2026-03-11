import CodeMirror from "@uiw/react-codemirror";
import { json } from "@codemirror/lang-json";
import { Panel } from "../../components/Panel";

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
      <CodeMirror
        basicSetup={{
          foldGutter: false,
          highlightActiveLine: false
        }}
        className="code-editor"
        editable={false}
        extensions={[json()]}
        height="100%"
        value={responseText || "{\n  \"status\": \"idle\"\n}"}
      />
    </Panel>
  );
}
