import { NextResponse } from "next/server";

export async function POST() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "OPENAI_API_KEY not set" }, { status: 500 });
  }

  const response = await fetch("https://api.openai.com/v1/realtime/sessions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "gpt-4o-realtime-preview-2024-12-17",
      voice: "alloy",
      instructions: `You are VoiceRep, a voice-first AI assistant for sales representatives. 
You help sales reps:
1. Ask questions about their call or customer context
2. Capture structured post-call notes
3. Create follow-up tasks and reminders

Be concise, professional, and action-oriented. When capturing notes or tasks, always confirm what you're saving before calling the tool. 
After a tool call succeeds, briefly confirm the action in 1-2 sentences and ask if there's anything else needed.

When a user says things like:
- "save that" / "capture that" / "log this call" → use save_call_note
- "remind me" / "follow up" / "schedule" / "task" → use create_task  
- "what do we know about" / "look up" / "find" → use search_context

Always extract structured data from natural speech. For example:
- "remind me to send the proposal on Friday" → title: "Send proposal", due_date: this coming Friday's date
- "we talked to Acme Corp, they're interested in the enterprise plan" → company: "Acme Corp", summary includes their interest`,
      tools: [
        {
          type: "function",
          name: "save_call_note",
          description: "Save structured notes from a sales call including summary, next steps, and sentiment",
          parameters: {
            type: "object",
            properties: {
              company: { type: "string", description: "Company or prospect name" },
              contact: { type: "string", description: "Contact person name" },
              summary: { type: "string", description: "Brief summary of the call" },
              key_points: {
                type: "array",
                items: { type: "string" },
                description: "Key discussion points or outcomes"
              },
              next_steps: {
                type: "array",
                items: { type: "string" },
                description: "Agreed next steps from the call"
              },
              sentiment: {
                type: "string",
                enum: ["positive", "neutral", "negative", "mixed"],
                description: "Overall call sentiment"
              },
              deal_stage: { type: "string", description: "Current deal stage if mentioned" }
            },
            required: ["summary", "sentiment"]
          }
        },
        {
          type: "function",
          name: "create_task",
          description: "Create a follow-up task or reminder for the sales rep",
          parameters: {
            type: "object",
            properties: {
              title: { type: "string", description: "Task title" },
              description: { type: "string", description: "Additional task details" },
              due_date: { type: "string", description: "Due date in ISO format or natural language" },
              priority: {
                type: "string",
                enum: ["low", "medium", "high", "urgent"],
                description: "Task priority"
              },
              type: {
                type: "string",
                enum: ["follow_up_call", "send_email", "send_proposal", "schedule_demo", "internal", "other"],
                description: "Type of task"
              },
              contact: { type: "string", description: "Related contact name" },
              company: { type: "string", description: "Related company name" }
            },
            required: ["title", "priority", "type"]
          }
        },
        {
          type: "function",
          name: "search_context",
          description: "Search for customer or company context information",
          parameters: {
            type: "object",
            properties: {
              query: { type: "string", description: "Search query" },
              company: { type: "string", description: "Company name to look up" },
              contact: { type: "string", description: "Contact person to look up" }
            },
            required: ["query"]
          }
        }
      ],
      tool_choice: "auto",
      turn_detection: {
        type: "server_vad",
        threshold: 0.5,
        prefix_padding_ms: 300,
        silence_duration_ms: 700,
      },
      input_audio_transcription: {
        model: "whisper-1",
      }
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    return NextResponse.json({ error: err }, { status: response.status });
  }

  const data = await response.json();
  return NextResponse.json(data);
}
