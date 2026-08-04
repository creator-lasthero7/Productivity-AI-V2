import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function GET(request) {
  try {
    const authHeader = request.headers.get('authorization');
    const cronSecret = process.env.CRON_SECRET || 'productivity-secret';
    
    const url = new URL(request.url);
    const querySecret = url.searchParams.get('secret');

    const isValid = !process.env.CRON_SECRET || (authHeader === `Bearer ${cronSecret}`) || (querySecret === cronSecret);
    
    if (!isValid) {
      return NextResponse.json({ error: 'Unauthorized access.' }, { status: 401 });
    }

    let users = [];
    try {
      const usersSnap = await getDocs(collection(db, 'users'));
      users = usersSnap.docs.map(doc => doc.data());
    } catch (e) {
      console.warn('Firestore unconfigured during cron execution.');
    }

    if (users.length === 0) {
      users = [{ email: 'vishwamdarji2@gmail.com', name: 'Vishwam Darji' }];
    }

    let nodemailer;
    try {
      nodemailer = require('nodemailer');
    } catch (e) {
      return NextResponse.json({ error: 'Nodemailer not installed.' }, { status: 500 });
    }

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    const apiKey = process.env.NVIDIA_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'NVIDIA API key not found.' }, { status: 500 });
    }

    const results = [];

    for (const user of users) {
      const email = user.email;
      const name = user.name || 'Productivity User';

      try {
        const qTasks = query(collection(db, 'tasks'), where('userEmail', '==', email));
        const qHabits = query(collection(db, 'habits'), where('userEmail', '==', email));
        
        const [snapTasks, snapHabits] = await Promise.all([getDocs(qTasks), getDocs(qHabits)]);
        
        const tasks = snapTasks.docs.map(d => d.data());
        const pendingTasks = tasks.filter(t => !t.done);
        const habits = snapHabits.docs.map(d => d.data());

        if (pendingTasks.length === 0 && habits.length === 0) {
          results.push({ email, status: 'skipped', reason: 'No active tasks or habits' });
          continue;
        }

        const taskText = pendingTasks.map(t => `- ${t.title} (Priority: ${t.priority})`).join('\n') || '(No pending tasks)';
        const habitText = habits.map(h => `- ${h.name} (Current Streak: ${h.streak})`).join('\n') || '(No active habits)';

        const systemPrompt = `You are a highly motivating, friendly, and slightly strict productivity coach. 
Write a short, personalized morning briefing for the user named ${name}.
Mention their specific tasks and their habits. Encourage them to keep their habit streaks alive and knock out their high-priority tasks today.
Keep it under 3 paragraphs. Use emojis. Do not use Markdown headings. Sound like a human coach.`;

        const userMessage = `My Pending Tasks:\n${taskText}\n\nMy Active Habits:\n${habitText}`;

        const aiResponse = await fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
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
            temperature: 0.7,
            max_tokens: 300
          }),
        });

        let aiMessage = "Hey there! Keep pushing towards your goals today! You've got this.";
        if (aiResponse.ok) {
          const data = await aiResponse.json();
          aiMessage = data.choices?.[0]?.message?.content?.trim() || aiMessage;
        }

        const htmlAiMessage = aiMessage.replace(/\n/g, '<br/>');

        const emailHtml = `
          <!DOCTYPE html>
          <html>
            <head><meta charset="utf-8"></head>
            <body style="font-family: 'Segoe UI', sans-serif; background-color: #050505; color: #f3f4f6; margin: 0; padding: 20px;">
              <div style="max-width: 600px; margin: 0 auto; background: rgba(18, 18, 18, 0.9); border: 1px solid #333; border-radius: 16px; overflow: hidden;">
                <div style="background: linear-gradient(135deg, #7c3aed 0%, #3b82f6 100%); padding: 30px 20px; text-align: center;">
                  <h1 style="margin: 0; color: white; font-size: 24px;">Daily AI Digest 🤖</h1>
                </div>
                <div style="padding: 30px 24px; font-size: 16px; line-height: 1.6; color: #e5e7eb;">
                  ${htmlAiMessage}
                  
                  <div style="margin-top: 30px; text-align: center;">
                    <a href="https://your-app-domain.com/dashboard" style="display: inline-block; background-color: #3b82f6; color: white; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: bold;">Open Dashboard</a>
                  </div>
                </div>
                <div style="padding: 15px; text-align: center; font-size: 12px; color: #6b7280; background: #000;">
                  Sent automatically by ProductivityAI
                </div>
              </div>
            </body>
          </html>
        `;

        await transporter.sendMail({
          from: `"Productivity AI Coach" <${process.env.SMTP_USER}>`,
          to: email,
          subject: `Your Daily AI Action Plan 🚀`,
          html: emailHtml,
        });

        results.push({ email, status: 'sent' });

        await sleep(2000);

      } catch (err) {
        console.error(`Error processing user ${email}:`, err);
        results.push({ email, status: 'error', error: err.message });
      }
    }

    return NextResponse.json({ success: true, processed: results.length, results });

  } catch (error) {
    console.error('Cron job error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
