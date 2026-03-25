import { processMessage } from "./parser.js";

if (!process.env.ANTHROPIC_API_KEY) {
  console.error("Missing ANTHROPIC_API_KEY — see .env.example");
  process.exit(1);
}

const input = process.argv[2];

if (!input) {
  console.log("Personal Researcher — Mock Harness\n");
  console.log('Usage: npm run mock -- "I\'m meeting Bill Gates tomorrow, what should I know?"\n');
  console.log("Examples:");
  console.log('  npm run mock -- "Research Photon AI - what do they do?"');
  console.log('  npm run mock -- "I need a detailed analysis on the AI chip market"');
  console.log('  npm run mock -- "Who is Jensen Huang? Meeting him next week"');
  process.exit(0);
}

console.log(`💬 You: ${input}\n`);

const { ack, result } = await processMessage(input);
console.log(`🤖 Agent: ${ack}\n`);
console.log(`⏳ Researching...\n`);

const reply = await result;
console.log(`🤖 Agent:\n${reply}\n`);
