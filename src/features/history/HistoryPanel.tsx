import { Panel } from "../../components/Panel";
import type { RecentRequestEntry } from "../../store/appStore";

type HistoryPanelProps = {
  entries: RecentRequestEntry[];
  onLoadEntry: (entryId: string) => void;
};

export function HistoryPanel({ entries, onLoadEntry }: HistoryPanelProps) {
  return (
    <Panel className="history-panel" title="Recent Requests">
      {entries.length === 0 ? (
        <div className="empty-state compact">
          <p>Executed requests are stored locally for quick replay.</p>
        </div>
      ) : (
        <ul className="history-list">
          {entries.map((entry) => (
            <li key={entry.id}>
              <button type="button" onClick={() => onLoadEntry(entry.id)}>
                <span className={`status-dot ${entry.ok ? "ok" : "error"}`} />
                <span className="history-method">{entry.methodName}</span>
                <span className="history-meta">
                  {new Date(entry.timestamp).toLocaleString()} · {entry.endpoint}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
