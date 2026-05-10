import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const body = await req.json();
  
  await new Promise(r => setTimeout(r, 200));
  
  const taskId = `task_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  
  const task = {
    id: taskId,
    created_at: new Date().toISOString(),
    title: body.title,
    description: body.description || null,
    due_date: body.due_date || null,
    priority: body.priority,
    type: body.type,
    contact: body.contact || null,
    company: body.company || null,
    status: "open",
    crm_url: `https://crm.example.com/tasks/${taskId}`,
  };
  
  return NextResponse.json({
    success: true,
    task_id: taskId,
    message: `Task created: "${task.title}"`,
    data: task,
  });
}
