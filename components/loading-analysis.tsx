"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Brain, FileText, TrendingUp, Lightbulb } from "lucide-react"
import { useState, useEffect } from "react"

const analysisSteps = [
  { icon: FileText, label: "Extracting text from CV", duration: 3000 },
  { icon: Brain, label: "Analyzing content with AI", duration: 8000 },
  { icon: TrendingUp, label: "Calculating category scores", duration: 6000 },
  { icon: Lightbulb, label: "Generating improvement suggestions", duration: 5000 },
]

export function LoadingAnalysis() {
  const [currentStep, setCurrentStep] = useState(0)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    let totalTime = 0
    const totalDuration = analysisSteps.reduce((sum, step) => sum + step.duration, 0)

    const timer = setInterval(() => {
      totalTime += 100
      const newProgress = Math.min((totalTime / totalDuration) * 100, 100)
      setProgress(newProgress)

      // Update current step
      let accumulatedTime = 0
      for (let i = 0; i < analysisSteps.length; i++) {
        accumulatedTime += analysisSteps[i].duration
        if (totalTime <= accumulatedTime) {
          setCurrentStep(i)
          break
        }
      }

      if (totalTime >= totalDuration) {
        clearInterval(timer)
      }
    }, 100)

    return () => clearInterval(timer)
  }, [])

  return (
    <Card className="max-w-2xl mx-auto mb-8 bg-slate-800/50 border-slate-700">
      <CardContent className="p-8">
        <div className="text-center space-y-6">
          <div className="flex items-center justify-center">
            <div className="relative">
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-purple-400"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <Brain className="h-8 w-8 text-purple-400" />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-2xl font-bold text-white">Analyzing Your CV</h3>
            <p className="text-slate-400">Our AI is processing your resume and generating detailed insights...</p>

            <div className="space-y-3">
              <Progress value={progress} className="w-full h-2" />
              <p className="text-sm text-slate-500">{Math.round(progress)}% complete</p>
            </div>

            <div className="space-y-3 mt-6">
              {analysisSteps.map((step, index) => {
                const Icon = step.icon
                const isActive = index === currentStep
                const isCompleted = index < currentStep

                return (
                  <div
                    key={index}
                    className={`flex items-center gap-3 p-3 rounded-lg transition-all ${
                      isActive
                        ? "bg-purple-500/20 border border-purple-500/50"
                        : isCompleted
                          ? "bg-green-500/10 border border-green-500/30"
                          : "bg-slate-700/30"
                    }`}
                  >
                    <Icon
                      className={`h-5 w-5 ${
                        isActive ? "text-purple-400" : isCompleted ? "text-green-400" : "text-slate-500"
                      }`}
                    />
                    <span
                      className={`text-sm ${
                        isActive ? "text-white font-medium" : isCompleted ? "text-green-300" : "text-slate-400"
                      }`}
                    >
                      {step.label}
                    </span>
                    {isActive && (
                      <div className="ml-auto">
                        <div className="animate-pulse w-2 h-2 bg-purple-400 rounded-full"></div>
                      </div>
                    )}
                    {isCompleted && (
                      <div className="ml-auto">
                        <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            <p className="text-xs text-slate-500 mt-4">
              This process typically takes 20-40 seconds depending on CV complexity
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
