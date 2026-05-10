import { NextRequest, NextResponse } from "next/server";

const MOCK_CUSTOMERS: Record<string, object> = {
  "acme": {
    company: "Acme Corp",
    industry: "Manufacturing",
    employees: 2400,
    revenue: "$180M ARR",
    contacts: [
      { name: "Jordan Lee", title: "VP of Operations", email: "jordan@acme.com", phone: "+1 555-0101" },
      { name: "Sam Rivera", title: "Procurement Lead", email: "sam@acme.com" }
    ],
    deal: { stage: "Proposal Sent", value: "$48,000", last_contact: "2024-01-08", probability: 65 },
    notes: "Interested in enterprise plan. Concerned about implementation timeline. Budget approved Q1.",
    tags: ["enterprise", "manufacturing", "high-value"]
  },
  "techflow": {
    company: "TechFlow Solutions",
    industry: "SaaS",
    employees: 340,
    revenue: "$22M ARR",
    contacts: [
      { name: "Alex Chen", title: "CTO", email: "alex@techflow.io" },
      { name: "Maria Santos", title: "Head of Engineering", email: "maria@techflow.io" }
    ],
    deal: { stage: "Discovery", value: "$12,000", last_contact: "2024-01-10", probability: 30 },
    notes: "Early stage. Technical evaluation in progress. No budget confirmed yet.",
    tags: ["smb", "saas", "technical-buyer"]
  },
  "globalretail": {
    company: "Global Retail Inc",
    industry: "Retail",
    employees: 8200,
    revenue: "$2.1B ARR",
    contacts: [
      { name: "Pat Williams", title: "Chief Digital Officer", email: "pat@globalretail.com" }
    ],
    deal: { stage: "Negotiation", value: "$220,000", last_contact: "2024-01-05", probability: 80 },
    notes: "Final contract review. Legal flagged two clauses. Expected close end of month.",
    tags: ["enterprise", "retail", "near-close"]
  }
};

export async function POST(req: NextRequest) {
  const body = await req.json();
  
  await new Promise(r => setTimeout(r, 400));
  
  const searchTerm = (body.company || body.query || "").toLowerCase().replace(/\s+/g, "");
  
  let result = null;
  for (const [key, data] of Object.entries(MOCK_CUSTOMERS)) {
    if (searchTerm.includes(key) || key.includes(searchTerm.slice(0, 4))) {
      result = data;
      break;
    }
  }
  
  if (result) {
    return NextResponse.json({
      success: true,
      found: true,
      data: result,
      message: `Found context for ${(result as any).company}`,
    });
  }
  
  return NextResponse.json({
    success: true,
    found: false,
    data: null,
    message: `No existing context found for "${body.company || body.query}". This appears to be a new prospect.`,
  });
}
