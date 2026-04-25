import Anthropic from '@anthropic-ai/sdk';
import { NextRequest, NextResponse } from 'next/server';
import { patients } from '@/lib/patients';

export async function POST(req: NextRequest) {
  try {
    const { patientId, messages } = await req.json();

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'Server configuration error' }, { status: 500 });
    }

    const patient = patients.find((p) => p.id === patientId);
    if (!patient) {
      return NextResponse.json({ error: 'Patient not found' }, { status: 404 });
    }

    const client = new Anthropic({ apiKey });

    const lastExchange = messages.slice(-4);
    const transcript = lastExchange
      .map((m: { role: string; content: string }) =>
        `${m.role === 'user' ? 'סטודנט' : patient.name}: ${m.content}`
      )
      .join('\n');

    const hintPrompt = `אתה מדריך קליני. צפה בשיחה הבאה ותן רמז קליני אחד קצר (משפט אחד בלבד) לסטודנט, ללא לשבור את הסימולציה.

מטופל: ${patient.name} (${patient.referralReason})

חלק אחרון מהשיחה:
${transcript}

תן רמז קצר ומעשי בעברית, כמו: "נסה/י לשקף את הרגש שהמטופל הביע עכשיו" או "שאל/י שאלה פתוחה על החוויה שלו".
כתוב רמז אחד בלבד, ללא הסבר נוסף.`;

    const response = await client.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 100,
      messages: [{ role: 'user', content: hintPrompt }],
    });

    const hint =
      response.content[0].type === 'text' ? response.content[0].text : '';

    return NextResponse.json({ hint });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
