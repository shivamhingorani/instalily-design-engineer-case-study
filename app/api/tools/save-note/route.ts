import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const body = await req.json();
  
  // Simulate processing delay
  await new Promise(r => setTimeout(r, 300));
  
  const noteId = `note_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  
  const note = {
    id: noteId,
    created_at: new Date().toISOString(),
    company: body.company || "Unknown",
    contact: body.contact || "Unknown",
    summary: body.summary,
    key_points: body.key_points || [],
    next_steps: body.next_steps || [],
    sentiment: body.sentiment,
    deal_stage: body.deal_stage || null,
    crm_url: `https://crm.example.com/notes/${noteId}`,
  };
  
  return NextResponse.json({
    success: true,
    note_id: noteId,
    message: `Note saved successfully for ${note.company}`,
    data: note,
  });
}
