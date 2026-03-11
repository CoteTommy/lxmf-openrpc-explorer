import { useEffect, useMemo, useState } from "react";
import { TopBar } from "./components/TopBar";
import { HistoryPanel } from "./features/history/HistoryPanel";
import { MethodBrowser } from "./features/method-browser/MethodBrowser";
import { RequestEditor } from "./features/request-editor/RequestEditor";
import { ResponseViewer } from "./features/response-viewer/ResponseViewer";
import { SchemaPanel } from "./features/schema-panel/SchemaPanel";
import { SettingsDialog } from "./features/settings/SettingsDialog";
import { fetchOpenRpcDocument } from "./lib/openrpc/spec-service";
import { buildMethodIndex } from "./lib/openrpc/parser";
import { generateRequestTemplate } from "./lib/openrpc/template";
import { executeJsonRpc } from "./lib/rpc/client";
import { useAppStore } from "./store/appStore";
import type { JsonRpcRequest } from "./types/rpc";
import "./styles/app.css";

export default function App() {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const specUrl = useAppStore((state) => state.specUrl);
  const rpcUrl = useAppStore((state) => state.rpcUrl);
  const searchQuery = useAppStore((state) => state.searchQuery);
  const spec = useAppStore((state) => state.spec);
  const specStatus = useAppStore((state) => state.specStatus);
  const specError = useAppStore((state) => state.specError);
  const selectedMethodName = useAppStore((state) => state.selectedMethodName);
  const requestDrafts = useAppStore((state) => state.requestDrafts);
  const responseText = useAppStore((state) => state.responseText);
  const responseOk = useAppStore((state) => state.responseOk);
  const responseTimestamp = useAppStore((state) => state.responseTimestamp);
  const responseSource = useAppStore((state) => state.responseSource);
  const isRunning = useAppStore((state) => state.isRunning);
  const recentRequests = useAppStore((state) => state.recentRequests);
  const setSpecUrl = useAppStore((state) => state.setSpecUrl);
  const setRpcUrl = useAppStore((state) => state.setRpcUrl);
  const setSearchQuery = useAppStore((state) => state.setSearchQuery);
  const setSelectedMethod = useAppStore((state) => state.setSelectedMethod);
  const setSpecLoading = useAppStore((state) => state.setSpecLoading);
  const setSpecSuccess = useAppStore((state) => state.setSpecSuccess);
  const setSpecErrorState = useAppStore((state) => state.setSpecError);
  const ensureRequestDraft = useAppStore((state) => state.ensureRequestDraft);
  const updateRequestDraft = useAppStore((state) => state.updateRequestDraft);
  const setRunStarted = useAppStore((state) => state.setRunStarted);
  const setRunFinished = useAppStore((state) => state.setRunFinished);
  const addHistoryEntry = useAppStore((state) => state.addHistoryEntry);
  const restoreHistoryEntry = useAppStore((state) => state.restoreHistoryEntry);

  const methods = useMemo(() => buildMethodIndex(spec, searchQuery), [spec, searchQuery]);
  const selectedMethod = useMemo(
    () => methods.all.find((method) => method.name === selectedMethodName) ?? null,
    [methods.all, selectedMethodName]
  );
  const currentDraft = selectedMethod ? requestDrafts[selectedMethod.name] ?? "" : "";

  useEffect(() => {
    const controller = new AbortController();

    async function loadSpec() {
      setSpecLoading();
      try {
        const document = await fetchOpenRpcDocument(specUrl, controller.signal);
        setSpecSuccess(document);
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        const message = error instanceof Error ? error.message : "Unknown spec loading error";
        setSpecErrorState(message);
      }
    }

    void loadSpec();

    return () => controller.abort();
  }, [setSpecErrorState, setSpecLoading, setSpecSuccess, specUrl]);

  useEffect(() => {
    if (!selectedMethod || !spec) {
      return;
    }

    const template = generateRequestTemplate(selectedMethod, spec);
    ensureRequestDraft(selectedMethod.name, template);
  }, [ensureRequestDraft, selectedMethod, spec]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        document.getElementById("method-search-input")?.focus();
      }

      if ((event.metaKey || event.ctrlKey) && event.key === ",") {
        event.preventDefault();
        setSettingsOpen(true);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  async function handleRunRequest() {
    if (!selectedMethod) {
      return;
    }

    let parsedRequest: JsonRpcRequest;
    try {
      parsedRequest = JSON.parse(currentDraft) as JsonRpcRequest;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Invalid JSON request";
      setRunFinished(false, JSON.stringify({ error: message }, null, 2), "local-validation");
      return;
    }

    const controller = new AbortController();
    setRunStarted();

    try {
      const response = await executeJsonRpc(rpcUrl, parsedRequest, controller.signal);
      const formattedResponse = JSON.stringify(response, null, 2);
      setRunFinished(!("error" in response), formattedResponse, "network");
      addHistoryEntry({
        endpoint: rpcUrl,
        methodName: selectedMethod.name,
        ok: !("error" in response),
        requestText: currentDraft,
        responseText: formattedResponse,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Request failed";
      const formattedResponse = JSON.stringify({ error: message }, null, 2);
      setRunFinished(false, formattedResponse, "network");
      addHistoryEntry({
        endpoint: rpcUrl,
        methodName: selectedMethod.name,
        ok: false,
        requestText: currentDraft,
        responseText: formattedResponse,
        timestamp: new Date().toISOString()
      });
    }
  }

  return (
    <div className="app-shell">
      <TopBar
        rpcUrl={rpcUrl}
        searchQuery={searchQuery}
        specUrl={specUrl}
        onOpenSettings={() => setSettingsOpen(true)}
        onSearchChange={setSearchQuery}
      />

      <div className="app-layout">
        <aside className="sidebar">
          <MethodBrowser
            methods={methods.filtered}
            selectedMethodName={selectedMethodName}
            searchQuery={searchQuery}
            specError={specError}
            specStatus={specStatus}
            onClearSelection={() => setSelectedMethod(null)}
            onMethodSelect={setSelectedMethod}
          />
        </aside>

        <main className="workspace">
          <section className="workspace-header panel">
            {selectedMethod ? (
              <>
                <div>
                  <p className="eyebrow">Method</p>
                  <h1>{selectedMethod.name}</h1>
                </div>
                <p className="method-summary">
                  {selectedMethod.summary ??
                    selectedMethod.description ??
                    "No summary is available for this method."}
                </p>
              </>
            ) : (
              <div className="empty-state">
                <h1>Select a method</h1>
                <p>
                  Load an OpenRPC spec, filter the method list, then pick a method to inspect and
                  run.
                </p>
              </div>
            )}
          </section>

          <section className="workspace-grid">
            <RequestEditor
              disabled={!selectedMethod || isRunning}
              methodName={selectedMethod?.name ?? null}
              requestText={currentDraft}
              onChange={(value) => {
                if (!selectedMethod) {
                  return;
                }
                updateRequestDraft(selectedMethod.name, value);
              }}
              onReset={() => {
                if (!selectedMethod || !spec) {
                  return;
                }
                updateRequestDraft(selectedMethod.name, generateRequestTemplate(selectedMethod, spec));
              }}
              onRunRequest={handleRunRequest}
            />

            <ResponseViewer
              isRunning={isRunning}
              responseOk={responseOk}
              responseSource={responseSource}
              responseText={responseText}
              responseTimestamp={responseTimestamp}
            />
          </section>

          <section className="support-grid">
            <SchemaPanel method={selectedMethod} spec={spec} />
            <HistoryPanel
              entries={recentRequests}
              onLoadEntry={(entryId) => restoreHistoryEntry(entryId)}
            />
          </section>
        </main>
      </div>

      <SettingsDialog
        isOpen={settingsOpen}
        rpcUrl={rpcUrl}
        specUrl={specUrl}
        onClose={() => setSettingsOpen(false)}
        onSave={(nextSpecUrl, nextRpcUrl) => {
          setSpecUrl(nextSpecUrl);
          setRpcUrl(nextRpcUrl);
          setSettingsOpen(false);
        }}
      />
    </div>
  );
}
