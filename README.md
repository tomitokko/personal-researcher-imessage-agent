# Personal Researcher

A personal research assistant that lives in iMessage. Text it a question, get back a useful brief.

## Why iMessage

Research usually happens right before you need it: in the back of an Uber, between meetings, walking to a coffee. iMessage is already open. No app to switch to, no tab to find. You text your question the same way you'd ask a friend, and the answer shows up in the same thread.

## How it works

You text a research question to a designated iMessage chat. The agent searches the web, synthesizes what it finds, and texts you back a brief.

It auto-detects two modes based on how you ask:
- **Quick**: a fast web search and a concise summary
- **Deep**: multiple searches with deeper reasoning for a thorough report

## Examples

**You:**
> Meeting Jensen tomorrow, what should I know?

**Agent:**
> Jensen Huang is the founder and CEO of NVIDIA. He's been running it since 1993. The company's basically become the backbone of the AI boom since their GPUs power most AI training.
>
> Key things for your meeting:
> - NVIDIA recently crossed $3T market cap, one of the most valuable companies in the world
> - Started NVIDIA at 30 from a Denny's booth with two co-founders
> - Known for wearing a leather jacket to literally every event
> - Currently pushing hard on sovereign AI, helping countries build their own AI infrastructure
>
> He's direct, technically deep, and surprisingly approachable. Come with a point of view, he respects that.

**You:**
> Quick brief on Photon before my call in 20 mins

**Agent:**
> Photon is an iMessage developer platform. They provide a TypeScript SDK that lets you build agents and automations on top of Apple's Messages app. Think of it as the messaging layer for conversational tools on iOS and macOS. Still early stage, mostly used by developers building personal or internal tools.

## Setup

Requires macOS and Node.js 22+.

```bash
npm install
cp .env.example .env
```

Add your `ANTHROPIC_API_KEY` to `.env`.

## Usage

### Test locally

```bash
npm run mock -- "Meeting Jensen tomorrow, what should I know?"
npm run mock -- "I need a detailed analysis on the AI chip market"
```

### Live on iMessage

Add `AGENT_CHAT` to your `.env`, the phone number or email of the chat you want to use:

```
AGENT_CHAT=+1234567890
```

Then run:

```bash
npm start
```

Text that contact. You'll get an acknowledgment, then the research brief.

Requires Full Disk Access in System Settings for iMessage database access.

## Stack

- [Photon imessage-kit](https://github.com/photon-hq/imessage-kit) for iMessage
- Anthropic API for web search and synthesis
- TypeScript, Node.js
