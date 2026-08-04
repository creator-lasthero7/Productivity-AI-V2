// Updated: 2026-08-04 - Deadline Check API
import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';

function getApiKey() {
  return process.env.NVIDIA_API_KEY || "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";
}

function findUrgentTasks(tasks) {
  const now = new Date();
  const in24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000);

  return tasks.filter((task) => {
    if (task.done || !task.dueDate) return false;

    let deadlineStr = task.dueDate;
    if (task.dueTime) {
      const timeParts = task.dueTime.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
      if (timeParts) {
        let hours = parseInt(timeParts[1], 10);
        const mins = timeParts[2];
        const ampm = timeParts[3];
        if (ampm) {
          if (ampm.toUpperCase() === 'PM' && hours !== 12) hours += 12;
          if (ampm.toUpperCase() === 'AM' && hours === 12) hours = 0;
        }
        deadlineStr += `T${String(hours).padStart(2, '0')}:${mins}:00`;
      }
    } else {
      deadlineStr += 'T23:59:59';
    }

    const deadline = new Date(deadlineStr);
    return deadline >= now && deadline <= in24Hours;
  });
}

function getUrgencyLevel(task) {
  const now = new Date();
  let deadlineStr = task.dueDate;
  if (task.dueTime) {
    const timeParts = task.dueTime.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
    if (timeParts) {
      let hours = parseInt(timeParts[1], 10);
      const mins = timeParts[2];
      const ampm = timeParts[3];
      if (ampm) {
        if (ampm.toUpperCase() === 'PM' && hours !== 12) hours += 12;
        if (ampm.toUpperCase() === 'AM' && hours === 12) hours = 0;
      }
      deadlineStr += `T${String(hours).padStart(2, '0')}:${mins}:00`;
    }
  } else {
    deadlineStr += 'T23:59:59';
  }
  const deadline = new Date(deadlineStr);
  const hoursLeft = (deadline - now) / (1000 * 60 * 60);

  if (hoursLeft <= 1) return 'CRITICAL';
  if (hoursLeft <= 6) return 'HIGH';
  return 'APPROACHING';
}

function formatTimeLeft(task) {
  const now = new Date();
  let deadlineStr = task.dueDate;
  if (task.dueTime) {
    const timeParts = task.dueTime.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
    if (timeParts) {
      let hours = parseInt(timeParts[1], 10);
      const mins = timeParts[2];
      const ampm = timeParts[3];
      if (ampm) {
        if (ampm.toUpperCase() === 'PM' && hours !== 12) hours += 12;
        if (ampm.toUpperCase() === 'AM' && hours === 12) hours = 0;
      }
      deadlineStr += `T${String(hours).padStart(2, '0')}:${mins}:00`;
    }
  } else {
    deadlineStr += 'T23:59:59';
  }
  const deadline = new Date(deadlineStr);
  const diff = deadline - now;
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

export async function POST(req) {
  try {
    const { userEmail, userName } = await req.json();

    if (!userEmail) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let userTasks = [];
    try {
      const q = query(collection(db, 'tasks'), where('userEmail', '==', userEmail));
      const snapshot = await getDocs(q);
      userTasks = snapshot.docs.map(doc => doc.data());
    } catch (e) {
      console.warn('Firestore unconfigured, skipping DB lookup in deadline check.');
    }

    const urgentTasks = findUrgentTasks(userTasks);

    if (urgentTasks.length === 0) {
      return NextResponse.json({ alerts: [], emailSent: false });
    }

    const apiKey = getApiKey();

    const alerts = [];

    if (apiKey) {
      const taskDescriptions = urgentTasks.map((t, i) => {
        const urgency = getUrgencyLevel(t);
        const timeLeft = formatTimeLeft(t);
        return `${i + 1}. "${t.title}" (Priority: ${t.priority}, Due in: ${timeLeft}, Urgency: ${urgency})`;
      }).join('\n');

      const systemPrompt = `You are a productivity AI assistant generating deadline alerts. For each task below, write a short, urgent, motivating notification message (1 sentence max). Use an appropriate emoji. Be specific about the time remaining. Output as a JSON array of strings, one per task.

IMPORTANT: Respond ONLY with a JSON array of strings. No markdown. No code blocks.`;

      const userMessage = `Generate alert messages for these approaching deadlines:\n${taskDescriptions}`;

      try {
        const fetchNvidiaApi = async (temp) => {
          return fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
              model: "nvidia/llama-3.3-nemotron-super-49b-v1.5",
              messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: userMessage }
              ],
              temperature: temp,
            }),
          });
        };

        let activeResponse = await fetchNvidiaApi(0.8);

        if (!activeResponse.ok) {
          activeResponse = await fetchNvidiaApi(0.7);
        }

        if (activeResponse.ok) {
          const data = await activeResponse.json();
          const text = data.choices?.[0]?.message?.content?.trim() || '';
          const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();

          let aiMessages;
          try {
            aiMessages = JSON.parse(cleaned);
          } catch {
            aiMessages = null;
          }

          urgentTasks.forEach((task, i) => {
            alerts.push({
              id: `deadline-${task.id}-${Date.now()}`,
              taskId: task.id,
              title: task.title,
              text: aiMessages?.[i] || `⏰ "${task.title}" is due in ${formatTimeLeft(task)}! Time to wrap it up.`,
              urgency: getUrgencyLevel(task),
              timeLeft: formatTimeLeft(task),
              dueDate: task.dueDate,
              dueTime: task.dueTime || '',
              priority: task.priority,
              type: 'DEADLINE',
              read: false,
              time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
            });
          });
        } else {
          urgentTasks.forEach((task) => {
            alerts.push({
              id: `deadline-${task.id}-${Date.now()}`,
              taskId: task.id,
              title: task.title,
              text: `⏰ "${task.title}" is due in ${formatTimeLeft(task)}! Don't miss this deadline.`,
              urgency: getUrgencyLevel(task),
              timeLeft: formatTimeLeft(task),
              dueDate: task.dueDate,
              dueTime: task.dueTime || '',
              priority: task.priority,
              type: 'DEADLINE',
              read: false,
              time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
            });
          });
        }
      } catch (aiError) {
        console.error('AI deadline alert generation failed:', aiError.message);
        urgentTasks.forEach((task) => {
          alerts.push({
            id: `deadline-${task.id}-${Date.now()}`,
            taskId: task.id,
            title: task.title,
            text: `⏰ "${task.title}" is due in ${formatTimeLeft(task)}! Don't miss this deadline.`,
            urgency: getUrgencyLevel(task),
            timeLeft: formatTimeLeft(task),
            dueDate: task.dueDate,
            dueTime: task.dueTime || '',
            priority: task.priority,
            type: 'DEADLINE',
            read: false,
            time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
          });
        });
      }
    } else {
      urgentTasks.forEach((task) => {
        alerts.push({
          id: `deadline-${task.id}-${Date.now()}`,
          taskId: task.id,
          title: task.title,
          text: `⏰ "${task.title}" is due in ${formatTimeLeft(task)}! Time to focus.`,
          urgency: getUrgencyLevel(task),
          timeLeft: formatTimeLeft(task),
          dueDate: task.dueDate,
          dueTime: task.dueTime || '',
          priority: task.priority,
          type: 'DEADLINE',
          read: false,
          time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
        });
      });
    }

    let emailSent = false;
    
    return NextResponse.json({ alerts, emailSent, emailDisabled: true });
  } catch (error) {
    console.error('Deadline check error:', error.message);
    return NextResponse.json({ alerts: [], emailSent: false, error: error.message }, { status: 500 });
  }
}
