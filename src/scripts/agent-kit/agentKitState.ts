import type { AgentToolId } from "../../data/agentKit";

export type BrowserPhase = "requesting" | "denied" | "driving" | "stopped" | "complete";

export type AgentKitState =
  | { readonly view: "file"; readonly phase: "opening" | "ready" }
  | { readonly view: "changes"; readonly phase: "opening" | "ready" }
  | { readonly view: "browser"; readonly phase: BrowserPhase };

export type AgentKitEvent =
  | { readonly type: "select_tool"; readonly tool: AgentToolId }
  | { readonly type: "ready" }
  | { readonly type: "allow_browser" }
  | { readonly type: "deny_browser" }
  | { readonly type: "stop_browser" }
  | { readonly type: "retry_browser" }
  | { readonly type: "complete_browser" };

export const INITIAL_AGENT_KIT_STATE: AgentKitState = {
  view: "file",
  phase: "ready",
};

const BROWSER_TRANSITIONS: Record<
  BrowserPhase,
  Partial<Record<AgentKitEvent["type"], BrowserPhase>>
> = {
  requesting: { allow_browser: "driving", deny_browser: "denied" },
  driving: { stop_browser: "stopped", complete_browser: "complete" },
  denied: { retry_browser: "requesting" },
  stopped: { retry_browser: "requesting" },
  complete: { retry_browser: "requesting" },
};

export function reduceAgentKitState(state: AgentKitState, event: AgentKitEvent): AgentKitState {
  if (event.type === "select_tool") {
    return stateForTool(event.tool);
  }
  if (state.view === "browser") {
    return reduceBrowserState(state.phase, event);
  }
  if (event.type === "ready") {
    return { view: state.view, phase: "ready" };
  }
  return state;
}

function stateForTool(tool: AgentToolId): AgentKitState {
  if (tool === "browser") {
    return { view: "browser", phase: "requesting" };
  }
  return { view: tool, phase: "opening" };
}

function reduceBrowserState(phase: BrowserPhase, event: AgentKitEvent): AgentKitState {
  const next = BROWSER_TRANSITIONS[phase][event.type] ?? phase;
  return { view: "browser", phase: next };
}
