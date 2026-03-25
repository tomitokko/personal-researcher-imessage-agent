import { IMessageSDK } from "@photon-ai/imessage-kit";
import { processMessage } from "./parser.js";

if (!process.env.ANTHROPIC_API_KEY) {
  console.error("Missing ANTHROPIC_API_KEY — see .env.example");
  process.exit(1);
}

const AGENT_CHAT = process.env.AGENT_CHAT;
if (!AGENT_CHAT) {
  console.error(
    "Missing AGENT_CHAT — set it to the phone number or email of the chat you want to use as your agent.\n" +
      "Example: AGENT_CHAT=+1234567890"
  );
  process.exit(1);
}

const sdk = new IMessageSDK({ debug: false });

console.log("🟢 Personal Researcher is running");
console.log(`   Watching chat: ${AGENT_CHAT}`);
console.log("   Text that chat a research request and I'll look it up.\n");

await sdk.startWatching({
  onDirectMessage: async (msg) => {
    if (!msg.isFromMe || !msg.text) return;
    if (msg.sender !== AGENT_CHAT && msg.chatId !== AGENT_CHAT) return;

    console.log(`📩 You: ${msg.text}`);

    try {
      const { ack, result } = await processMessage(msg.text);

      // Send acknowledgment immediately
      await sdk.send(AGENT_CHAT, ack);
      console.log(`💬 Ack sent`);

      // Wait for research, then send result
      const reply = await result;
      await sdk.send(AGENT_CHAT, reply);
      console.log(`✅ Research delivered\n`);
    } catch (err) {
      console.error(`❌ Error:`, err);
      await sdk.send(AGENT_CHAT, "Sorry, hit a snag researching that. Try again?");
    }
  },

  onError: (err) => {
    console.error("Watcher error:", err);
  },
});
