import { NextResponse } from "next/server";

const SYSTEM = `You are VoiceRep, a voice-first AI assistant for sales representatives.
You help sales reps capture post-call notes, create follow-up tasks, and look up customer context.
Be concise and professional. Reply in 1–3 sentences unless the rep asks for more detail.
When the rep asks to look up a company or contact, always call search_context.
When the rep asks to save notes or log a call, call save_call_note.
When the rep asks to create a task or reminder, call create_task.`;

const TOOLS = [
  {
    type: "function",
    function: {
      name: "search_context",
      description: "Search for customer or company context information",
      parameters: {
        type: "object",
        properties: {
          query: { type: "string", description: "Search query" },
          company: { type: "string", description: "Company name to look up" },
          contact: { type: "string", description: "Contact person to look up" },
        },
        required: ["query"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "save_call_note",
      description: "Save structured notes from a sales call",
      parameters: {
        type: "object",
        properties: {
          company: { type: "string" },
          contact: { type: "string" },
          summary: { type: "string" },
          key_points: { type: "array", items: { type: "string" } },
          next_steps: { type: "array", items: { type: "string" } },
          sentiment: { type: "string", enum: ["positive", "neutral", "negative", "mixed"] },
          deal_stage: { type: "string" },
        },
        required: ["summary", "sentiment"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "create_task",
      description: "Create a follow-up task or reminder for the sales rep",
      parameters: {
        type: "object",
        properties: {
          title: { type: "string" },
          description: { type: "string" },
          due_date: { type: "string" },
          priority: { type: "string", enum: ["low", "medium", "high", "urgent"] },
          type: { type: "string", enum: ["follow_up_call", "send_email", "send_proposal", "schedule_demo", "internal", "other"] },
          contact: { type: "string" },
          company: { type: "string" },
        },
        required: ["title", "priority", "type"],
      },
    },
  },
];

const MOCK_CUSTOMERS: Record<string, Record<string, unknown>> = {
  acme: {
    company: "Acme Corp", industry: "Manufacturing", employees: 2400, revenue: "$180M ARR",
    contacts: [
      { name: "Jordan Lee", title: "VP of Operations", email: "jordan@acme.com" },
      { name: "Sam Rivera", title: "Procurement Lead", email: "sam@acme.com" },
    ],
    deal: { stage: "Proposal Sent", value: "$48,000", probability: 65 },
    notes: "Interested in enterprise plan. Budget approved Q1.",
  },
  techflow: {
    company: "TechFlow Solutions", industry: "SaaS", employees: 340, revenue: "$22M ARR",
    contacts: [
      { name: "Alex Chen", title: "CTO", email: "alex@techflow.io" },
    ],
    deal: { stage: "Discovery", value: "$12,000", probability: 30 },
    notes: "Early stage. Technical evaluation in progress.",
  },
  globalretail: {
    company: "Global Retail Inc", industry: "Retail", employees: 8200, revenue: "$2.1B ARR",
    contacts: [
      { name: "Pat Williams", title: "Chief Digital Officer", email: "pat@globalretail.com" },
    ],
    deal: { stage: "Negotiation", value: "$220,000", probability: 80 },
    notes: "Final contract review. Expected close end of month.",
  },
};

function runTool(name: string, args: Record<string, unknown>): Record<string, unknown> {
  if (name === "search_context") {
    const q = String(args.company ?? args.query ?? "").toLowerCase().replace(/\s+/g, "");
    for (const [key, data] of Object.entries(MOCK_CUSTOMERS)) {
      if (q.includes(key) || key.includes(q.slice(0, 4))) {
        return { success: true, found: true, data, message: `Found context for ${data.company}` };
      }
    }
    return { success: true, found: false, data: null, message: `No context found for "${args.company ?? args.query}"` };
  }
  if (name === "save_call_note") {
    const id = `note_${Date.now()}`;
    return { success: true, note_id: id, message: `Note saved for ${args.company ?? "call"}` };
  }
  if (name === "create_task") {
    const id = `task_${Date.now()}`;
    return { success: true, task_id: id, message: `Task created: "${args.title}"` };
  }
  return { error: "Unknown tool" };
}

type OAIMessage = { role: string; content: string | null; tool_calls?: unknown[]; tool_call_id?: string };

export async function POST(req: Request) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return NextResponse.json({ error: "OPENAI_API_KEY not set" }, { status: 500 });

  const { messages } = await req.json() as { messages: Array<{ role: string; content: string }> };

  const conversation: OAIMessage[] = [
    { role: "system", content: SYSTEM },
    ...messages,
  ];

  const executedToolCalls: Array<{ id: string; name: string; args: Record<string, unknown>; result: Record<string, unknown> }> = [];

  for (let turn = 0; turn < 5; turn++) {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: "gpt-4o-mini", messages: conversation, tools: TOOLS, tool_choice: "auto" }),
    });

    if (!res.ok) {
      const err = await res.text();
      return NextResponse.json({ error: err }, { status: res.status });
    }

    const data = await res.json();
    const choice = data.choices[0];
    const msg = choice.message as OAIMessage & { tool_calls?: Array<{ id: string; function: { name: string; arguments: string } }> };

    if (choice.finish_reason === "tool_calls" && msg.tool_calls?.length) {
      conversation.push(msg);
      for (const tc of msg.tool_calls) {
        let args: Record<string, unknown> = {};
        try { args = JSON.parse(tc.function.arguments); } catch { /* empty */ }
        const result = runTool(tc.function.name, args);
        executedToolCalls.push({ id: tc.id, name: tc.function.name, args, result });
        conversation.push({ role: "tool", tool_call_id: tc.id, content: JSON.stringify(result) });
      }
    } else {
      return NextResponse.json({ text: msg.content ?? "", executedToolCalls });
    }
  }

  return NextResponse.json({ text: "Something went wrong.", executedToolCalls });
}
