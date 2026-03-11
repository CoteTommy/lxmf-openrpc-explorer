import CodeMirror from "@uiw/react-codemirror";
import { json } from "@codemirror/lang-json";
import { Panel } from "../../components/Panel";

type RequestEditorProps = {
  disabled: boolean;
  methodName: string | null;
  onChange: (value: string) => void;
  onReset: () => void;
  onRunRequest: () => void;
  requestText: string;
};

export function RequestEditor({
  disabled,
  methodName,
  onChange,
  onReset,
  onRunRequest,
  requestText
}: RequestEditorProps) {
  return (
    <Panel
      className="editor-panel"
      title="Request"
      actions={
        <div className="button-row">
          <button className="button button-ghost" disabled={disabled} type="button" onClick={onReset}>
            Reset Template
          </button>
          <button
            className="button button-primary"
            disabled={disabled}
            type="button"
            onClick={onRunRequest}
          >
            Run Request
          </button>
        </div>
      }
    >
      <div className="editor-meta">
        <span>{methodName ? `Editing ${methodName}` : "Select a method to build a request"}</span>
        <span>Shortcut: Ctrl/Cmd + Enter</span>
      </div>
      <CodeMirror
        basicSetup={{
          foldGutter: false,
          highlightActiveLine: false
        }}
        className="code-editor"
        editable={!disabled}
        extensions={[json()]}
        height="100%"
        value={requestText}
        onChange={onChange}
        onKeyDown={(event) => {
          if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
            event.preventDefault();
            if (!disabled) {
              onRunRequest();
            }
          }
        }}
      />
    </Panel>
  );
}
