import Anthropic from '@anthropic-ai/sdk';
import { NextRequest, NextResponse } from 'next/server';
import { patients } from '@/lib/patients';

export async function POST(req: NextRequest) {
  try {
    const { patientId, messages, studentName, studentGender } = await req.json();

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'Server configuration error' }, { status: 500 });
    }

    const patient = patients.find((p) => p.id === patientId);
    if (!patient) {
      return NextResponse.json({ error: 'Patient not found' }, { status: 404 });
    }

    const client = new Anthropic({ apiKey });

    const studentSuffix = studentName
      ? `\n\nפרטי הסטודנט/ית שמולך: שמ${studentGender === 'female' ? 'ה' : 'ו'} ${studentName}. פנה/י אלי${studentGender === 'female' ? 'ה' : ''} בשמ${studentGender === 'female' ? 'ה' : 'ו'} לפחות פעם אחת בשיחה. השתמש/י בצורת הפנייה המתאימה למגדר${studentGender === 'female' ? ' נקבה' : ' זכר'} בעברית.`
      : '';

    const response = await client.messages.create({
      model: 'claude-sonnet-4-5',
      max_tokens: 600,
      system: patient.systemPrompt + studentSuffix,
      messages: messages.map((m: { role: string; content: string }) => ({
        role: m.role,
        content: m.content,
      })),
    });

    const text =
      response.content[0].type === 'text' ? response.content[0].text : '';

    return NextResponse.json({ message: text });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
