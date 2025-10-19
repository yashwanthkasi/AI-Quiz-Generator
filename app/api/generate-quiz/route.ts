import { NextRequest, NextResponse } from 'next/server';
import { QuizGenerationRequest, Quiz } from '@/lib/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const GROQ_API_KEY = process.env.GROQ_API_KEY;
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

function buildPrompt(request: QuizGenerationRequest): string {
  const { mode, topic, content, settings } = request;
  const { questionTypes, numberOfQuestions, difficulty, focusArea, additionalInstructions } = settings;

  const questionTypesStr = questionTypes.map(t => {
    switch (t) {
      case 'mcq_single': return 'Multiple Choice (Single Answer)';
      case 'mcq_multiple': return 'Multiple Choice (Multiple Answers)';
      case 'true_false': return 'True/False';
      case 'fill_blank': return 'Fill in the Blanks';
      case 'short_answer': return 'Short Answer';
      default: return t;
    }
  }).join(', ');

  let prompt = `You are an expert quiz generator. Generate exactly ${numberOfQuestions} high-quality quiz questions about "${topic}".

`;

  if (content) {
    prompt += `Use the following study material as the basis for your questions:\n\n${content.substring(0, 8000)}\n\n`;
  }

  prompt += `Question Requirements:
- Question types to include: ${questionTypesStr}
- Difficulty level: ${difficulty === 'mixed' ? 'Mix of beginner, intermediate, and advanced' : difficulty}
- Focus area: ${focusArea === 'mixed' ? 'Balance between conceptual understanding and practical application' : focusArea}
- Distribute question types evenly across the quiz
${additionalInstructions ? `- Additional requirements: ${additionalInstructions}\n` : ''}
Instructions:
1. Each question must be clear, unambiguous, and test understanding
2. For Multiple Choice questions:
   - Provide 4 options for single answer questions
   - Provide 4-6 options for multiple answer questions
   - Make distractors plausible but clearly incorrect
   - correct_answer should be a string (e.g., "A") for single answer
   - correct_answer should be an array (e.g., ["A", "B"]) for multiple answers
3. For True/False questions:
   - correct_answer should be "true" or "false" (lowercase string)
4. For Fill in the Blanks:
   - Use _____ to indicate the blank in the question
   - correct_answer should be the exact word or phrase (as a string)
5. For Short Answer:
   - Ask questions that require brief explanations
   - correct_answer should be a comprehensive model answer
6. Each question MUST include a detailed explanation that:
   - Explains why the correct answer is correct
   - Clarifies common misconceptions
   - Provides additional context or related information
7. Assign appropriate difficulty levels to each question

Return ONLY valid JSON (no markdown formatting, no code blocks) in this exact format:
{
  "quiz_title": "Clear, descriptive title for the quiz",
  "questions": [
    {
      "id": 1,
      "type": "mcq_single|mcq_multiple|true_false|fill_blank|short_answer",
      "question": "The question text",
      "options": ["A) Option 1", "B) Option 2", "C) Option 3", "D) Option 4"],
      "correct_answer": "A" or ["A", "B"] or "true" or "the answer",
      "explanation": "Detailed explanation of the answer",
      "difficulty": "beginner|intermediate|advanced"
    }
  ]
}`;

  return prompt;
}

export async function POST(request: NextRequest) {
  try {
    if (!GROQ_API_KEY || GROQ_API_KEY === 'your_groq_api_key_here') {
      return NextResponse.json(
        { error: 'Groq API key is not configured. Please add your GROQ_API_KEY to the .env file.' },
        { status: 500 }
      );
    }

    const body: QuizGenerationRequest = await request.json();

    if (!body.topic || !body.settings) {
      return NextResponse.json(
        { error: 'Missing required fields: topic and settings' },
        { status: 400 }
      );
    }

    const prompt = buildPrompt(body);

    const groqResponse = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${GROQ_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          {
            role: 'system',
            content: 'You are an expert quiz generator. Always return valid JSON without markdown formatting.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 4000,
      }),
    });

    if (!groqResponse.ok) {
      const error = await groqResponse.text();
      console.error('Groq API error:', error);
      return NextResponse.json(
        { error: 'Failed to generate quiz. Please check your API key and try again.' },
        { status: groqResponse.status }
      );
    }

    const groqData = await groqResponse.json();
    const content = groqData.choices[0]?.message?.content;

    if (!content) {
      throw new Error('No content received from Groq API');
    }

    let cleanedContent = content.trim();
    if (cleanedContent.startsWith('```json')) {
      cleanedContent = cleanedContent.replace(/```json\n?/g, '').replace(/```\n?$/g, '');
    } else if (cleanedContent.startsWith('```')) {
      cleanedContent = cleanedContent.replace(/```\n?/g, '');
    }

    const quiz: Quiz = JSON.parse(cleanedContent);

    if (!quiz.questions || !Array.isArray(quiz.questions) || quiz.questions.length === 0) {
      throw new Error('Invalid quiz format received');
    }

    quiz.topic = body.topic;
    quiz.created_at = new Date().toISOString();

    return NextResponse.json(quiz);
  } catch (error) {
    console.error('Error generating quiz:', error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'An unexpected error occurred while generating the quiz'
      },
      { status: 500 }
    );
  }
}
