import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

/**
 * Generate blog subtitle + HTML content from a title
 */
export async function generateBlogContent(title) {
  const prompt = `You are a professional blog writer. Given the blog title below, generate:
1. A compelling subtitle (1-2 sentences)
2. A full blog post in clean HTML (use <h2>, <p>, <ul>, <li>, <strong> tags — no <html>/<body> wrapper)

Title: "${title}"

Respond in this exact JSON format:
{
  "subtitle": "...",
  "content": "<h2>...</h2><p>...</p>..."
}`;

  const result = await model.generateContent(prompt);
  const text = result.response.text();

  // Strip markdown code fences if present
  const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
  return JSON.parse(cleaned);
}

/**
 * Fix grammar in blog content (HTML-aware)
 */
export async function correctGrammar(content) {
  const prompt = `Fix all grammar, spelling, and punctuation errors in the following HTML blog content.
Preserve all HTML tags exactly. Only fix the text content inside the tags.
Return only the corrected HTML, no explanation.

HTML:
${content}`;

  const result = await model.generateContent(prompt);
  return result.response.text().trim();
}
