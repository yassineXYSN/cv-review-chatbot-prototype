"use server"

import { generateText } from "ai"
import { openai } from "@ai-sdk/openai"

interface Message {
  role: "system" | "user" | "assistant"
  content: string
}

interface ChatRequest {
  messages: Message[]
  cvData: any
  isEvaluation?: boolean
}

export async function handleChatMessage({ messages, cvData, isEvaluation = false }: ChatRequest): Promise<string> {
  try {
    // Prepare the messages for the AI
    const aiMessages = messages.map((msg) => ({
      role: msg.role,
      content: msg.content,
    }))

    // Generate response with AI
    const { text } = await generateText({
      model: openai("gpt-4o"),
      messages: aiMessages,
      temperature: isEvaluation ? 0.1 : 0.7, // Lower temperature for evaluation for more consistent results
      maxTokens: isEvaluation ? 1000 : 500,
    })

    return text
  } catch (error) {
    console.error("Error generating chat response:", error)
    throw new Error("Failed to generate response")
  }
}
