import type { UIMessage } from "ai";

/** Plain text of a message: its text parts joined, without tool calls. */
export const messageText = (message: UIMessage) =>
  message.parts
    .filter((part): part is Extract<UIMessage["parts"][number], { type: "text" }> => part.type === "text")
    .map((part) => part.text)
    .join("\n\n");
