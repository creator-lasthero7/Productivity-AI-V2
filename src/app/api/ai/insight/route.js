import { NextResponse } from 'next/server';

function getApiKey() {
  return process.env.NVIDIA_API_KEY || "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";
}

export async function POST(req) {
  try {
    const apiKey = getApiKey();
    const { stats, type } = await req.json();

    // Fast Commands AI generation
    if (type === 'fast_commands') {
      const fallbackCmds = [
        stats?.pendingTasks 
          ? `Focus 25 mins on priority item: ${stats.pendingTasks.split(',')[0].slice(0, 30)}`
          : 'Review session notes and extract key discussion insights',
        'Generate PDF summary report of completed sprint milestones',
        'Schedule 15-min focus break after upcoming task sprint',
        'Organize email inbox and file priority action items'
      ];

      if (!apiKey) {
        return NextResponse.json({ commands: fallbackCmds });
      }

      const systemPrompt = `You are a personal AI productivity assistant. Output EXACTLY a JSON array of 4 short, high-value, actionable task titles. Example: ["Task 1", "Task 2", "Task 3", "Task 4"]. No markdown code blocks, no text before or after, strictly pure JSON array format.`;
      const userMessage = `User stats: Pending tasks: ${stats.pendingTasks || 'None'}, Completed: ${stats.completedTasks || 0}. Generate 4 actionable fast commands.`;

      const response = await fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "meta/llama-3.1-8b-instruct",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userMessage }
          ],
          temperature: 0.7,
          max_tokens: 256,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const text = data.choices?.[0]?.message?.content?.trim() || "";
        try {
          const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim();
          const parsed = JSON.parse(cleanedText);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return NextResponse.json({ commands: parsed.slice(0, 4) });
          }
        } catch (e) {
          console.error("Failed to parse AI fast commands JSON:", e);
        }
      }
      return NextResponse.json({ commands: fallbackCmds });
    }

    // Default Insight generation
    if (!apiKey) {
      return NextResponse.json({ 
        insight: "✨ Keep focusing on one task at a time — consistency beats intensity!"
      });
    }

    const systemPrompt = `You are a personal AI productivity coach. Given stats about a user's productivity, provide EXACTLY ONE short, encouraging, actionable sentence. Use an emoji at the start. No markdown. No asterisks. Respond with exactly one sentence.`;

    const userMessage = `Stats:
- Tasks completed: ${stats.completedTasks || 0}
- Active goals: ${stats.activeGoals || 0}  
- Habit streak: ${stats.bestStreak || 0} days
- Focus hours: ${stats.focusHours || 0}
- Insight type: ${type === 'analytics' ? 'analytical observation about trends' : 'quick motivational tip for today'}

Respond with exactly one sentence.`;

    const response = await fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "meta/llama-3.1-8b-instruct",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userMessage }
        ],
        temperature: 0.7,
        max_tokens: 128,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Nvidia API Error:', response.status, errorText);
      return NextResponse.json({ 
        insight: "✨ You're making steady progress. Keep focusing on one task at a time!" 
      });
    }

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content?.trim() || 
      "✨ You're making steady progress. Keep focusing on one task at a time!";
    
    return NextResponse.json({ insight: text });
  } catch (error) {
    console.error('AI Insight Error:', error.message);
    return NextResponse.json({ 
      insight: "✨ You're making steady progress. Keep focusing on one task at a time!" 
    });
  }
}
