import { NextRequest, NextResponse } from 'next/server';
import { getSystemPrompt } from '@/characterConfig';

interface Message {
  id: string;
  content: string;
  isUser: boolean;
  timestamp: Date;
}

export async function POST(request: NextRequest) {
  try {
    const { message, messages } = await request.json();

    if (!message) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    const useLocalApis = process.env.USE_LOCAL_APIS === 'true';
    
    if (useLocalApis) {
      try {
        // Use Ollama
        const ollamaResponse = await fetch(process.env.OLLAMA_API_URL!, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: process.env.OLLAMA_MODEL || 'llama3',
            prompt: buildPrompt(message, messages),
            stream: false,
          }),
        });

        if (!ollamaResponse.ok) {
          throw new Error('Ollama API request failed');
        }

        const ollamaData = await ollamaResponse.json();
        return NextResponse.json({ message: ollamaData.response });
      } catch (error) {
        console.error('Ollama connection failed:', error);
        return NextResponse.json({ 
          message: "I'm sorry, but I can't connect to the local AI service right now. Please make sure Ollama is running and try again. You can start Ollama by running 'ollama serve' in your terminal." 
        });
      }
    } else {
      // Use OpenAI (fallback)
      const openaiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [
            { role: 'system', content: getSystemPrompt() },
            ...messages.map((msg: Message) => ({
              role: msg.isUser ? 'user' : 'assistant',
              content: msg.content,
            })),
            { role: 'user', content: message },
          ],
          max_tokens: 1000,
        }),
      });

      if (!openaiResponse.ok) {
        throw new Error('OpenAI API request failed');
      }

      const openaiData = await openaiResponse.json();
      return NextResponse.json({ message: openaiData.choices[0].message.content });
    }
  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { error: 'Failed to process message' },
      { status: 500 }
    );
  }
}

function buildPrompt(userMessage: string, messages: Message[]): string {
  const systemPrompt = getSystemPrompt();
  
  // Build conversation history
  const conversationHistory = messages
    .slice(-10) // Keep last 10 messages
    .map(msg => `${msg.isUser ? 'User' : 'Assistant'}: ${msg.content}`)
    .join('\n');

  return `${systemPrompt}

Conversation history:
${conversationHistory}

User: ${userMessage}
Assistant:`;
}
