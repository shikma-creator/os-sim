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

    const transcript = messages
      .map((m: { role: string; content: string }) =>
        `${m.role === 'user' ? 'סטודנט' : patient.name}: ${m.content}`
      )
      .join('\n');

    const feedbackPrompt = `אתה מדריך קליני בתוכנית לעבודה סוציאלית. עליך לנתח שיחה בין סטודנט לבין מטופל מדומה ולתת משוב מקצועי, מעודד ומפורט בעברית.

פרטי המקרה:
- מטופל: ${patient.name}, גיל ${patient.age}
- סיבת הפנייה: ${patient.referralReason}
- פגישה מספר: ${patient.sessionNumber}

תמליל השיחה:
${transcript}

נתח את השיחה לפי הקריטריונים הבאים ותן משוב בפורמט JSON בדיוק:
{
  "overall": "סיכום כללי של 2-3 משפטים",
  "strengths": ["חוזקה 1", "חוזקה 2", "חוזקה 3"],
  "improvements": ["הצעה לשיפור 1", "הצעה לשיפור 2"],
  "skillsAnalysis": {
    "validation": {
      "score": 0-10,
      "comment": "הערה על אימות רגשי",
      "examples": ["ציטוט מהשיחה אם קיים"]
    },
    "reflection": {
      "score": 0-10,
      "comment": "הערה על רפלקציה",
      "examples": ["ציטוט מהשיחה אם קיים"]
    },
    "openQuestions": {
      "score": 0-10,
      "comment": "הערה על שאלות פתוחות",
      "examples": ["ציטוט מהשיחה אם קיים"]
    },
    "closedQuestions": {
      "count": מספר,
      "examples": ["ציטוט אם קיים"]
    },
    "clarification": {
      "count": מספר,
      "examples": ["ציטוט אם קיים"]
    }
  },
  "encouragement": "משפט עידוד אישי לסטודנט"
}

חשוב: היה מעודד ותומך. זהו תרגול של מתחילים. הדגש תמיד את החיובי לפני השלילי.`;

    const response = await client.messages.create({
      model: 'claude-sonnet-4-5',
      max_tokens: 2000,
      messages: [{ role: 'user', content: feedbackPrompt }],
    });

    const text =
      response.content[0].type === 'text' ? response.content[0].text : '{}';

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json({ error: 'Invalid feedback format' }, { status: 500 });
    }

    const feedback = JSON.parse(jsonMatch[0]);
    return NextResponse.json({ feedback });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
