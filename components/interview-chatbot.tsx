"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { Send, Bot, User, AlertCircle, CheckCircle, XCircle } from "lucide-react"
import { cn } from "@/lib/utils"
import { Progress } from "@/components/ui/progress"
import { handleChatMessage } from "@/app/actions/chat-actions"

interface Message {
  role: "system" | "user" | "assistant"
  content: string
}

interface InterviewChatbotProps {
  cvData: any
  onInterviewComplete: (score: number, feedback: string) => void
}

export function InterviewChatbot({ cvData, onInterviewComplete }: InterviewChatbotProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [interviewStage, setInterviewStage] = useState(0)
  const [interviewComplete, setInterviewComplete] = useState(false)
  const [truthScore, setTruthScore] = useState<number | null>(null)
  const [feedback, setFeedback] = useState("")
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Start the interview when component mounts
  useEffect(() => {
    startInterview()
  }, [])

  // Scroll to bottom when messages change
  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // Focus input after loading
  useEffect(() => {
    if (!isLoading && inputRef.current) {
      inputRef.current.focus()
    }
  }, [isLoading])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  const startInterview = async () => {
    setIsLoading(true)

    // Initial system message to set up the interview context
    const initialMessage: Message = {
      role: "system",
      content: `I'm going to interview you about your CV to verify your experience and skills. I'll ask specific questions about your background, and at the end I'll evaluate how consistent your answers are with your CV. Let's begin with a brief introduction.`,
    }

    setMessages([initialMessage])

    try {
      // Get first interview question
      const response = await handleChatMessage({
        messages: [
          {
            role: "system",
            content: `You are an AI interviewer. You're conducting an interview to verify if the candidate's responses match their CV. 
            
CV Data: ${JSON.stringify(cvData)}

Your task is to ask probing questions about their experience, skills, and background to determine if they're being truthful about their CV. 
Start with a friendly introduction and your first question. Be conversational but thorough.`,
          },
        ],
        cvData,
      })

      if (response) {
        setMessages((prev) => [...prev, { role: "assistant", content: response }])
        setInterviewStage(1)
      }
    } catch (error) {
      console.error("Error starting interview:", error)
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "I'm sorry, I couldn't start the interview. Please try again.",
        },
      ])
    }

    setIsLoading(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (input.trim() === "" || isLoading) return

    const userMessage = input.trim()
    setInput("")
    setIsLoading(true)

    // Add user message to chat
    setMessages((prev) => [...prev, { role: "user", content: userMessage }])

    try {
      // If we're at the final stage, evaluate truthfulness
      if (interviewStage >= 5) {
        // Add thinking message
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: "Thank you for completing the interview. I'm now evaluating your responses...",
          },
        ])

        // Get evaluation
        const evaluation = await handleChatMessage({
          messages: [
            ...messages,
            { role: "user", content: userMessage },
            {
              role: "system",
              content: `Now evaluate if the candidate's responses are consistent with their CV. 
              Provide a truthfulness score from 0-100 and detailed feedback.
              Format your response exactly like this:
              SCORE: [number between 0-100]
              FEEDBACK: [detailed explanation of the score, inconsistencies found, etc.]`,
            },
          ],
          cvData,
          isEvaluation: true,
        })

        if (evaluation) {
          // Parse score and feedback
          const scoreMatch = evaluation.match(/SCORE:\s*(\d+)/i)
          const feedbackMatch = evaluation.match(/FEEDBACK:\s*([\s\S]+)/i)

          const score = scoreMatch ? Number.parseInt(scoreMatch[1]) : 50
          const feedbackText = feedbackMatch ? feedbackMatch[1].trim() : "No detailed feedback available."

          setTruthScore(score)
          setFeedback(feedbackText)
          setInterviewComplete(true)
          onInterviewComplete(score, feedbackText)
        }
      } else {
        // Get next question
        const response = await handleChatMessage({
          messages: [
            ...messages,
            { role: "user", content: userMessage },
            {
              role: "system",
              content: `Continue the interview. Ask the next question based on their response and the CV data. 
              Be conversational but probe for specific details that would verify their experience.
              This is question ${interviewStage + 1} of 5.`,
            },
          ],
          cvData,
        })

        if (response) {
          setMessages((prev) => [...prev, { role: "assistant", content: response }])
          setInterviewStage((prev) => prev + 1)
        }
      }
    } catch (error) {
      console.error("Error in chat:", error)
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "I'm sorry, I encountered an error processing your response. Please try again.",
        },
      ])
    }

    setIsLoading(false)
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-500"
    if (score >= 60) return "text-yellow-500"
    return "text-red-500"
  }

  const getScoreBadge = (score: number) => {
    if (score >= 80) return { variant: "default" as const, text: "Highly Consistent" }
    if (score >= 60) return { variant: "secondary" as const, text: "Mostly Consistent" }
    return { variant: "destructive" as const, text: "Inconsistent" }
  }

  return (
    <Card className="w-full h-[600px] flex flex-col bg-slate-800/50 border-slate-700">
      <CardHeader className="px-6 py-4 border-b border-slate-700 flex flex-row items-center justify-between">
        <CardTitle className="text-xl flex items-center gap-2">
          <Bot className="h-5 w-5 text-purple-400" />
          CV Verification Interview
        </CardTitle>
        {!interviewComplete && (
          <Badge variant="outline" className="bg-purple-500/20">
            Question {interviewStage}/5
          </Badge>
        )}
      </CardHeader>

      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4 pb-4">
          {messages
            .filter((m) => m.role !== "system")
            .map((message, index) => (
              <div
                key={index}
                className={cn(
                  "flex items-start gap-3 max-w-[80%] rounded-lg p-3",
                  message.role === "assistant" ? "bg-slate-700/50 mr-auto" : "bg-purple-600/30 ml-auto",
                )}
              >
                {message.role === "assistant" ? (
                  <Bot className="h-5 w-5 mt-1 text-purple-400 flex-shrink-0" />
                ) : (
                  <User className="h-5 w-5 mt-1 text-purple-400 flex-shrink-0" />
                )}
                <div className="text-sm text-slate-300 whitespace-pre-line">{message.content}</div>
              </div>
            ))}

          {isLoading && (
            <div className="flex items-start gap-3 max-w-[80%] rounded-lg p-3 bg-slate-700/50">
              <Bot className="h-5 w-5 mt-1 text-purple-400" />
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"></div>
                <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse delay-150"></div>
                <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse delay-300"></div>
              </div>
            </div>
          )}

          {interviewComplete && truthScore !== null && (
            <div className="bg-slate-700/80 rounded-lg p-4 mt-6">
              <div className="text-center mb-4">
                <h3 className="text-xl font-bold text-white mb-2">Interview Complete</h3>
                <div className="flex items-center justify-center gap-2">
                  {truthScore >= 80 ? (
                    <CheckCircle className="h-5 w-5 text-green-400" />
                  ) : truthScore >= 60 ? (
                    <AlertCircle className="h-5 w-5 text-yellow-400" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-400" />
                  )}
                  <span className="font-medium">Truthfulness Assessment</span>
                </div>
              </div>

              <div className="mb-4">
                <div className="flex justify-between mb-2">
                  <span className="text-sm text-slate-400">Consistency Score</span>
                  <span className={`font-bold ${getScoreColor(truthScore)}`}>{truthScore}%</span>
                </div>
                <Progress
                  value={truthScore}
                  className="h-2"
                  style={
                    {
                      "--progress-background": truthScore >= 80 ? "#22c55e" : truthScore >= 60 ? "#eab308" : "#ef4444",
                    } as React.CSSProperties
                  }
                />
              </div>

              <Badge variant={getScoreBadge(truthScore).variant} className="mb-3">
                {getScoreBadge(truthScore).text}
              </Badge>

              <div className="text-sm text-slate-300 whitespace-pre-line">{feedback}</div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      <CardFooter className="p-4 border-t border-slate-700">
        {!interviewComplete ? (
          <form onSubmit={handleSubmit} className="flex w-full gap-2">
            <Input
              ref={inputRef}
              placeholder="Type your response..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isLoading}
              className="flex-1 bg-slate-700/50 border-slate-600 focus-visible:ring-purple-500"
            />
            <Button
              type="submit"
              size="icon"
              disabled={isLoading || input.trim() === ""}
              className="bg-purple-600 hover:bg-purple-700"
            >
              <Send className="h-4 w-4" />
              <span className="sr-only">Send</span>
            </Button>
          </form>
        ) : (
          <Button onClick={() => startInterview()} className="w-full bg-purple-600 hover:bg-purple-700">
            Restart Interview
          </Button>
        )}
      </CardFooter>
    </Card>
  )
}
