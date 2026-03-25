import { classifyRequest, research } from "./agent.js";

export async function processMessage(text: string): Promise<{
  ack: string;
  result: Promise<string>;
}> {
  const request = await classifyRequest(text);

  const modeLabel = request.mode === "deep" ? "deep dive" : "quick search";
  const ack = `On it — doing a ${modeLabel} on ${request.query}. Give me a moment.`;

  const result = research(request);

  return { ack, result };
}
