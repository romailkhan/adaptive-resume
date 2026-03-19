import { createOpenaiChat } from '@tanstack/ai-openai'
import type { OpenAIChatModel } from '@tanstack/ai-openai'

/**
 * OpenRouter model - use openai/gpt-oss-20b:free for free tier.
 * See https://openrouter.ai/models for alternatives.
 */
const OPENROUTER_MODEL = 'openai/gpt-5.2' as OpenAIChatModel

/**
 * Creates an AI text adapter for chat completions via OpenRouter.
 *
 * If you get "404 No endpoints available matching your guardrail restrictions":
 * 1. Go to https://openrouter.ai/settings/privacy
 * 2. Adjust your data policy and guardrail settings to allow the model
 */
export function createAIAdapter() {
  const apiKey = process.env.OPENROUTER_API_KEY

  if (!apiKey) {
    throw new Error(
      'OPENROUTER_API_KEY is required. Set it in your environment.'
    )
  }

  return createOpenaiChat(OPENROUTER_MODEL, apiKey, {
    baseURL: 'https://openrouter.ai/api/v1',
    // OpenRouter app attribution (recommended for free tier)
    defaultHeaders: {
      Referer: 'https://adaptive-resume-builder.local',
      'X-OpenRouter-Title': 'Adaptive Resume Builder',
    },
  })
}
