import OpenAI from 'openai';

const getClient = () =>
  new OpenAI({
    apiKey: process.env.OPENAI_API_KEY || 'sk-placeholder',
    baseURL: 'https://api.deepseek.com/v1',
  });

export async function POST(req: Request) {
  try {
    const { prompt } = await req.json();
    if (!prompt) {
      return Response.json({ error: 'Prompt is required' }, { status: 400 });
    }

    const client = getClient();
    const completion = await client.chat.completions.create({
      model: 'deepseek-chat',
      messages: [
        {
          role: 'system',
          content:
            'You are an expert assistant. Provide detailed, well-organized, helpful responses. Use markdown formatting where appropriate.',
        },
        { role: 'user', content: prompt },
      ],
      max_tokens: 2048,
      temperature: 0.7,
    });

    return Response.json({ result: completion.choices[0]?.message?.content || '' });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return Response.json({ error: message }, { status: 500 });
  }
}
