"use client";

import { getToolName, type DynamicToolUIPart, type ToolUIPart } from "ai";
import { Tool, ToolContent, ToolHeader, ToolSection } from "@/components/ai-elements/tool";
import { useTranslation } from "@/context/i18n-context";
import { ASSISTANT_TOOLS, type AssistantToolName } from "../types";

const isKnownTool = (name: string): name is AssistantToolName => (ASSISTANT_TOOLS as readonly string[]).includes(name);

/** A data query the assistant ran: which one, its state, and the filters and result for whoever wants to check. */
export function AssistantToolCall({ part }: { part: ToolUIPart | DynamicToolUIPart }) {
  const { t } = useTranslation();
  const name = getToolName(part);
  const title = isKnownTool(name) ? t(`ai.assistant.tool.names.${name}`) : name;

  return (
    <Tool>
      <ToolHeader title={title} state={part.state} statusLabel={t(`ai.assistant.tool.status.${part.state}`)} />
      <ToolContent>
        {part.input !== undefined && <ToolSection title={t("ai.assistant.tool.params")} value={part.input} />}
        {part.state === "output-available" && <ToolSection title={t("ai.assistant.tool.result")} value={parseOutput(part.output)} />}
        {part.state === "output-error" && (
          <ToolSection title={t("ai.assistant.tool.error")} value={part.errorText ?? ""} tone="error" />
        )}
      </ToolContent>
    </Tool>
  );
}

/** Laravel tools return JSON text; show it formatted when it parses. */
function parseOutput(output: unknown) {
  if (typeof output !== "string") return output;
  try {
    return JSON.parse(output);
  } catch {
    return output;
  }
}
