import type { AgentToolId } from "../../data/agentKit";

export type AgentKitState =
  | { readonly view: "file"; readonly phase: "opening" | "ready" }
  | { readonly view: "changes"; readonly phase: "opening" | "ready" }
  | {
      readonly view: "browser";
      readonly phase: "requesting" | "denied" | "driving" | "stopped" | "complete";
    };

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

function reduceBrowserState(
  phase: Extract<AgentKitState, { view: "browser" }>["phase"],
  event: AgentKitEvent,
): AgentKitState {
  if (event.type === "allow_browser" && phase === "requesting") {
    return { view: "browser", phase: "driving" };
  }
  if (event.type === "deny_browser" && phase === "requesting") {
    return { view: "browser", phase: "denied" };
  }
  if (event.type === "stop_browser" && phase === "driving") {
    return { view: "browser", phase: "stopped" };
  }
  if (event.type === "complete_browser" && phase === "driving") {
    return { view: "browser", phase: "complete" };
  }
  if (
    event.type === "retry_browser" &&
    (phase === "denied" || phase === "stopped" || phase === "complete")
  ) {
    return { view: "browser", phase: "requesting" };
  }
  return { view: "browser", phase };
}
