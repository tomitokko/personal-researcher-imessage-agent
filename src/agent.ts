import Anthropic from "@anthropic-ai/sdk";
import type { ResearchRequest, ResearchMode } from "./types.js";

const client = new Anthropic();

const CLASSIFY_PROMPT = `You are a router for a personal research assistant that lives in iMessage.

Given a user message, determine:
1. The research query — what they actually want researched
2. The mode — "quick" for a brief lookup, "deep" for a thorough analysis
3. The context — any context about WHY they need this (e.g. "meeting with them tomorrow")

Rules for choosing mode:
- Default to "quick" — most people just want a fast brief
- Only use "deep" if they explicitly ask for detailed/thorough/deep/comprehensive analysis
- Words like "detailed", "thorough", "deep dive", "comprehensive", "in-depth" → deep
- Words like "quick", "brief", "tell me about", "who is", "what is" → quick

Respond with ONLY valid JSON:
{
  "query": "the research subject or question",
  "mode": "quick" or "deep",
  "context": "why they need it, or null"
}`;

export async function classifyRequest(text: string): Promise<ResearchRequest> {
  const message = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 256,
    system: CLASSIFY_PROMPT,
    messages: [{ role: "user", content: text }],
  });

  const content = message.content[0];
  if (content.type !== "text") throw new Error("Unexpected response type");

  // Strip markdown code fences if present
  const raw = content.text.replace(/^```(?:json)?\s*\n?/m, "").replace(/\n?```\s*$/m, "");
  const parsed = JSON.parse(raw);
  return {
    query: String(parsed.query),
    mode: parsed.mode === "deep" ? "deep" : "quick",
    context: parsed.context ? String(parsed.context) : null,
  };
}

export async function research(request: ResearchRequest): Promise<string> {
  if (request.mode === "deep") {
    return deepResearch(request);
  }
  return quickResearch(request);
}

async function quickResearch(request: ResearchRequest): Promise<string> {
  const systemPrompt = buildSystemPrompt(request, "quick");

  const response = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 4096,
    system: systemPrompt,
    messages: [{ role: "user", content: request.query }],
    tools: [
      {
        type: "web_search_20250305",
        name: "web_search",
        max_uses: 5,
      },
    ],
  });

  return extractTextResponse(response);
}

async function deepResearch(request: ResearchRequest): Promise<string> {
  const systemPrompt = buildSystemPrompt(request, "deep");

  const response = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 16000,
    system: systemPrompt,
    thinking: {
      type: "enabled",
      budget_tokens: 10000,
    },
    messages: [{ role: "user", content: request.query }],
    tools: [
      {
        type: "web_search_20250305",
        name: "web_search",
        max_uses: 10,
      },
    ],
  });

  return extractTextResponse(response);
}

function buildSystemPrompt(request: ResearchRequest, mode: ResearchMode): string {
  const contextLine = request.context
    ? `\nContext for why they need this: ${request.context}`
    : "";

  if (mode === "quick") {
    return `You are a personal research assistant that replies over iMessage.

The user asked you to research something. Do a web search and give them a useful, concise brief.
${contextLine}

Reply format rules:
- Write like you're texting a friend who's smart — casual but informative
- Keep it scannable: short paragraphs, bullet points where helpful
- If they're meeting someone, lead with the most useful context for that meeting
- No fluff, no filler, no "Here's what I found:"
- Just go straight into the useful information
- End with one line like "Anything specific you want me to dig into?"
- Keep the total reply under ~300 words`;
  }

  return `You are a personal research assistant that replies over iMessage.

The user asked for a thorough, detailed research brief. Do multiple web searches and give them a comprehensive analysis.
${contextLine}

Reply format rules:
- Write like a smart friend giving a detailed briefing — structured but conversational
- Use clear sections with line breaks between them
- Include specific facts, numbers, and recent developments
- If they're meeting someone, structure around what's most useful for that meeting
- No fluff, no filler, no "Here's what I found:"
- Just go straight into the research
- End with "Want me to go deeper on any of these?"
- Can be longer — up to ~800 words if the depth warrants it`;
}

function extractTextResponse(response: Anthropic.Messages.Message): string {
  const textBlocks = response.content.filter(
    (block): block is Anthropic.Messages.TextBlock => block.type === "text"
  );

  if (textBlocks.length === 0) {
    throw new Error("No text in response");
  }

  // Text blocks are fragmented due to citation interleaving — concatenate directly
  const combined = textBlocks.map((b) => b.text).join("");
  if (!combined.trim()) {
    throw new Error("Empty text response");
  }

  return combined;
}
