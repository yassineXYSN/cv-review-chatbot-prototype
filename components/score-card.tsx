import type React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { CheckCircle, AlertTriangle } from "lucide-react"

interface ScoreCardProps {
  category: string
  score: number
  explanation: string
  strengths: string[]
  gaps: string[]
}

export function ScoreCard({ category, score, explanation, strengths, gaps }: ScoreCardProps) {
  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-400"
    if (score >= 60) return "text-yellow-400"
    return "text-red-400"
  }

  const getProgressColor = (score: number) => {
    if (score >= 80) return "bg-green-500"
    if (score >= 60) return "bg-yellow-500"
    return "bg-red-500"
  }

  return (
    <Card className="bg-slate-700/50 border-slate-600 hover:border-purple-500/50 transition-colors">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg text-white">{category}</CardTitle>
          <div className={`text-2xl font-bold ${getScoreColor(score)}`}>{score}%</div>
        </div>
        <Progress
          value={score}
          className="h-2"
          style={
            {
              "--progress-background": getProgressColor(score),
            } as React.CSSProperties
          }
        />
      </CardHeader>

      <CardContent className="space-y-4">
        <p className="text-sm text-slate-300">{explanation}</p>

        {strengths.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle className="h-4 w-4 text-green-400" />
              <span className="text-sm font-medium text-green-400">Strengths</span>
            </div>
            <ul className="space-y-1">
              {strengths.slice(0, 3).map((strength, index) => (
                <li key={index} className="text-xs text-slate-400 flex items-start gap-2">
                  <span className="text-green-400 mt-1">•</span>
                  <span>{strength}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {gaps.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="h-4 w-4 text-yellow-400" />
              <span className="text-sm font-medium text-yellow-400">Areas for Improvement</span>
            </div>
            <ul className="space-y-1">
              {gaps.slice(0, 3).map((gap, index) => (
                <li key={index} className="text-xs text-slate-400 flex items-start gap-2">
                  <span className="text-yellow-400 mt-1">•</span>
                  <span>{gap}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
