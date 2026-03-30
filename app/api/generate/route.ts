import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

export async function POST(req: NextRequest) {
  const { expertise, interests, goals } = await req.json();

  if (!expertise || expertise.trim().length < 5) {
    return NextResponse.json({ error: "Please describe your expertise and research interests." }, { status: 400 });
  }

  const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
    baseURL: "https://api.deepseek.com/v1",
  });

  const systemPrompt = `You are an expert in academic networking, interdisciplinary research, and scientific collaboration. Given a researcher's profile, suggest collaboration opportunities and potential partners.

Follow this format:

# Research Collaboration Recommendations

## Your Profile Analysis
[Interpretation of stated expertise and interests]

## Recommended Collaboration Types

### Within-Field Collaborators
[5-7 researchers or research groups that would complement your work within your field. Describe expertise, institution type, and why they are good matches.]

### Cross-Disciplinary Opportunities
[3-5 specific cross-disciplinary collaboration opportunities. For each: discipline, potential partner type, and specific synergy.]

### Industry Partnerships
[Relevant industry/academic partnerships if applicable to the research area]

## Collaboration Strategy

### Finding Partners
- Key conferences to attend for networking
- Professional societies and working groups
- Online platforms (ResearchGate, Academia.edu, departmental seminar series)

### Approaching Potential Collaborators
[Tips for cold outreach to potential collaborators]

### Collaboration Models
[Specific models to propose: co-PI on grant, data sharing agreement, cross-institutional consortium, student exchange, multi-PI project]

## Funding Opportunities for Collaborative Projects
[Relevant multi-institutional or collaborative grant programs]

## Recommended Next Steps
[Prioritized action items: conferences to attend, networks to join, papers to reach out about]

Be specific about fields, institution types, and concrete next steps. Note where AI limitations exist regarding current awareness of individual researchers' interests.`;
  const userPrompt = `My Expertise: ${expertise}
Research Interests: ${interests || "Not specified"}
Collaboration Goals: ${goals || "Not specified"}`;

  try {
    const completion = await openai.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.7,
      max_tokens: 2800,
    });

    const result = completion.choices[0]?.message?.content || "No response generated.";
    return NextResponse.json({ result });
  } catch (error: unknown) {
    console.error("DeepSeek API error:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
