import { NextResponse } from 'next/server';

function getApiKey() {
  return process.env.NVIDIA_API_KEY || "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";
}

export async function POST(req) {
  try {
    const apiKey = getApiKey();
    const { message, tasks, habits, goals, events } = await req.json();

    if (!apiKey) {
      return NextResponse.json({
        reply: "⚠️ NVIDIA API key not found. Please check your .env.local file.",
        actions: []
      });
    }

    // Get actual current date (server time, IST-safe via UTC)
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0]; // YYYY-MM-DD
    const tomorrowStr = new Date(now.getTime() + 86400000).toISOString().split('T')[0];
    const nextWeekStr = new Date(now.getTime() + 7 * 86400000).toISOString().split('T')[0];
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1;
    const currentDay = now.getDate();

    const taskList = (tasks || []).map(t => `- [${t.done ? 'x' : ' '}] ${t.title} (id:${t.id})`).join('\n');
    const habitList = (habits || []).map(h => `- ${h.name} (streak: ${h.streak})`).join('\n');
    const goalList = (goals || []).map(g => `- ${g.title} (${g.progress}%)`).join('\n');
    const eventList = (events || []).map(e => `- ${e.title} (${e.date} ${e.time})`).join('\n');

    const systemPrompt = `You are an intelligent AI Productivity Assistant for a high-performance productivity workspace.
You can help users create tasks, habits, goals, and schedule meetings/events simultaneously in a single prompt.

⚠️ CRITICAL DATE RULES (YOU MUST STRICTLY FOLLOW THESE):
- TODAY'S REAL DATE IS: ${todayStr} (Day: ${currentDay}, Month: ${currentMonth}, Year: ${currentYear})
- TOMORROW IS: ${tomorrowStr}
- NEXT WEEK STARTS: ${nextWeekStr}
- You MUST NEVER create tasks or meetings with a date before ${todayStr}.
- If the user says "tomorrow", use exactly: ${tomorrowStr}
- If the user says "next week", use exactly: ${nextWeekStr}
- If the user gives NO date at all, default dueDate/date to TODAY: ${todayStr}
- If the user mentions a weekday name like "Monday" or "Friday", calculate the NEXT upcoming occurrence of that day on or after ${todayStr}.
- NEVER use year ${currentYear - 1} or any earlier year. Default year is ALWAYS ${currentYear} or later.
- ALL date fields (dueDate, date, targetDate) MUST be in YYYY-MM-DD format and >= ${todayStr}.

INSTRUCTIONS:
You MUST respond strictly with a valid JSON object matching this structure:
{
  "reply": "Friendly response summarizing what you did or answering the user.",
  "actions": [
    { "type": "CREATE_TASK", "payload": { "title": "Task title", "priority": "HIGH|MEDIUM|LOW", "category": "Work|Personal|Study|Health|Finance", "dueDate": "YYYY-MM-DD", "dueTime": "12:00 PM" } },
    { "type": "CREATE_HABIT", "payload": { "name": "Habit name", "emoji": "🔥", "target": 7 } },
    { "type": "CREATE_GOAL", "payload": { "title": "Goal title", "category": "Career|Health|Finance|Learning", "targetDate": "YYYY-MM-DD" } },
    { "type": "CREATE_MEETING", "payload": { "title": "Meeting title", "date": "YYYY-MM-DD", "time": "10:00 AM", "type": "meeting" } },
    { "type": "COMPLETE_TASK", "payload": { "id": "task_id" } }
  ]
}

RULES:
- If the user asks to create multiple items at once (task + habit + goal, etc.), include ALL of them inside the "actions" array.
- If the user is asking a general question (e.g. "how are you", "what can you do"), set "actions": [].
- ALWAYS return valid JSON. Do NOT include Markdown, code fences, or any text outside JSON.
- Before returning, double-check that every dueDate and date field is >= ${todayStr}.`;

    const userMessage = `User Request: "${message}"

CURRENT DATE CONTEXT (use these exact values for dates):
- Today: ${todayStr}
- Tomorrow: ${tomorrowStr}
- Next Week: ${nextWeekStr}

Current Workspace State:
Tasks:
${taskList || '(none)'}

Habits:
${habitList || '(none)'}

Goals:
${goalList || '(none)'}

Meetings/Events:
${eventList || '(none)'}`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 25000);

    const response = await fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      signal: controller.signal,
      body: JSON.stringify({
        model: "meta/llama-3.1-8b-instruct",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userMessage }
        ],
        temperature: 0.2,
        max_tokens: 1024,
      }),
    });
    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Nvidia API Error:', response.status, errorText);
      return NextResponse.json({
        reply: `I processed your request: "${message}". Is there anything specific you would like me to organize for you?`,
        actions: []
      });
    }

    const data = await response.json();
    const responseText = data.choices?.[0]?.message?.content?.trim() || '';

    // Robust JSON Extractor
    let parsed;
    try {
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        parsed = JSON.parse(jsonMatch[0]);
      } else {
        parsed = JSON.parse(responseText);
      }
    } catch (parseErr) {
      parsed = { reply: responseText, actions: [] };
    }

    // Ensure actions is array
    if (!parsed.actions && parsed.action) {
      parsed.actions = parsed.action.type !== 'NONE' ? [parsed.action] : [];
    } else if (!parsed.actions) {
      parsed.actions = [];
    }

    // ✅ Server-side safety guard: auto-correct any past dates the AI still returns
    parsed.actions = parsed.actions.map(act => {
      if (!act?.payload) return act;
      if (act.payload.dueDate && act.payload.dueDate < todayStr) {
        act.payload.dueDate = todayStr;
      }
      if (act.payload.date && act.payload.date < todayStr) {
        act.payload.date = todayStr;
      }
      if (act.payload.targetDate && act.payload.targetDate < todayStr) {
        act.payload.targetDate = nextWeekStr;
      }
      return act;
    });

    return NextResponse.json(parsed);

  } catch (error) {
    console.error('AI Chat Error:', error.message || error);
    return NextResponse.json({
      reply: `I'm here to help! What tasks, habits, or goals would you like me to set up?`,
      actions: []
    });
  }
}
