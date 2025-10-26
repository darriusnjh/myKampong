import OpenAI from 'openai';
import { Project, Event } from '../types';

const apiKey = import.meta.env.VITE_OPENAI_API_KEY;

console.log('API Key loaded:', apiKey ? 'Yes' : 'No');
console.log('Environment variables:', import.meta.env);

if (!apiKey) {
  console.warn('OpenAI API key not found. Please add VITE_OPENAI_API_KEY to your .env file');
}

const openai = apiKey ? new OpenAI({
  apiKey,
  dangerouslyAllowBrowser: true // Note: In production, use a backend proxy
}) : null;

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

interface ChatContext {
  projects: Project[];
  events: Event[];
  userInterests?: string[];
  userName?: string;
}

function buildSystemPrompt(context: ChatContext): string {
  const { projects, events, userInterests, userName } = context;
  
  const projectsList = projects.map(p => 
    `- ${p.name} (${p.category}): ${p.description}. Status: ${p.status}. Volunteers: ${p.volunteers}`
  ).join('\n');

  const eventsList = events.map(e => {
    const startDate = new Date(e.startDate).toLocaleDateString();
    return `- ${e.name} (${e.category}): ${e.description}. Date: ${startDate}. Attendees: ${e.attendeeCount}`;
  }).join('\n');

  const interestsText = userInterests && userInterests.length > 0 
    ? `The user is interested in: ${userInterests.join(', ')}.`
    : '';

  return `You are a helpful community assistant for a local project and event management platform. ${userName ? `The user's name is ${userName}.` : ''} ${interestsText}

Your role is to:
1. Answer questions about community projects and events
2. Provide personalized recommendations based on user interests
3. Help users discover opportunities to get involved
4. Be friendly, encouraging, and community-focused

Available Projects:
${projectsList || 'No projects available yet.'}

Available Events:
${eventsList || 'No events available yet.'}

When recommending projects or events:
- Consider the user's interests if provided
- Highlight opportunities that match their preferences
- Provide specific details about timing, location, and how to get involved
- Be enthusiastic about community engagement

Keep responses concise, friendly, and actionable. Use emojis occasionally to add warmth.`;
}

export async function sendChatMessage(
  messages: ChatMessage[],
  context: ChatContext
): Promise<string> {
  console.log('sendChatMessage called with:', { messages, context });
  
  if (!openai) {
    console.error('OpenAI client not initialized - API key missing');
    return "I'm sorry, but the chatbot is not configured. Please add your OpenAI API key to the .env file.";
  }

  try {
    const systemPrompt = buildSystemPrompt(context);
    console.log('System prompt:', systemPrompt);
    
    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages
      ],
      temperature: 0.7,
      max_tokens: 500,
    });

    const response = completion.choices[0]?.message?.content || 'Sorry, I could not generate a response.';
    console.log('OpenAI response:', response);
    return response;
  } catch (error) {
    console.error('OpenAI API error:', error);
    if (error instanceof Error) {
      console.error('Error message:', error.message);
      if (error.message.includes('API key')) {
        return "There's an issue with the API key. Please check your configuration.";
      }
      if (error.message.includes('401')) {
        return "Invalid API key. Please check your OpenAI API key in the .env file.";
      }
      if (error.message.includes('429')) {
        return "Rate limit exceeded. Please try again in a moment.";
      }
      return `Sorry, I encountered an error: ${error.message}`;
    }
    return 'Sorry, I encountered an unexpected error. Please try again.';
  }
}

export function generateQuickPrompts(context: ChatContext): string[] {
  const prompts = [
    "What events are happening soon?",
    "Show me projects I can join",
    "What's popular in my area?",
  ];

  if (context.userInterests && context.userInterests.length > 0) {
    const interest = context.userInterests[0];
    prompts.push(`Find ${interest.toLowerCase()} opportunities`);
  }

  if (context.projects.length > 0) {
    prompts.push("Tell me about active projects");
  }

  return prompts.slice(0, 4);
}
