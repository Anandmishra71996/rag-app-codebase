import OpenAI from 'openai';
import { config } from '../config.js';
import { RetrievalResult } from '../types.js';
import { buildPrompt } from './promptBuilder.js';

const openai = new OpenAI({ apiKey: config.openai.apiKey });

export async function askQuestion(
    question: string,
    retrievedCode: RetrievalResult[]
): Promise<string> {
    try {
        const prompt = buildPrompt(question, retrievedCode);

        const response = await openai.chat.completions.create({
            model: config.openai.llmModel,
            messages: [
                {
                    role: 'system',
                    content: 'You are a helpful coding assistant that answers questions about codebases.',
                },
                {
                    role: 'user',
                    content: prompt,
                },
            ],
            temperature: 0.3,
            max_tokens: 2000,
        });

        return response.choices[0].message.content || 'No response generated';
    } catch (error) {
        console.error('Error querying LLM:', error);
        throw error;
    }
}
