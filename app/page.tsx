"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Upload, FileText, Brain, Star, Lightbulb, TrendingUp, AlertCircle, Award, MessageSquare } from "lucide-react"
import { CVDropzone } from "@/components/cv-dropzone"
import { ScoreCard } from "@/components/score-card"
import { LoadingAnalysis } from "@/components/loading-analysis"
import { InterviewChatbot } from "@/components/interview-chatbot"

interface AnalysisResult {
  summary: string
  improvements: string
  skills_analysis: string
  interview_prep: string
  category_scores: Record<
    string,
    {
      score: number
      explanation: string
      strengths: string[]
      gaps: string[]
    }
  >
  final_score: number
  structured_data: any
}

export default function CVAnalyzer() {
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [truthScore, setTruthScore] = useState<number | null>(null)
  const [truthFeedback, setTruthFeedback] = useState<string>("")

  const handleFileUpload = async (file: File) => {
    setIsAnalyzing(true)
    setError(null)
    setAnalysisResult(null)
    setTruthScore(null)
    setTruthFeedback("")

    try {
      const formData = new FormData()
      formData.append("file", file)

      const response = await fetch("/api/analyze-cv", {
        method: "POST",
        body: formData,
      })

      if (!response.ok) {
        throw new Error("Analysis failed")
      }

      const result = await response.json()
      setAnalysisResult(result)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsAnalyzing(false)
    }
  }

  const handleInterviewComplete = (score: number, feedback: string) => {
    setTruthScore(score)
    setTruthFeedback(feedback)
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-500"
    if (score >= 60) return "text-yellow-500"
    return "text-red-500"
  }

  const getScoreBadgeVariant = (score: number) => {
    if (score >= 80) return "default"
    if (score >= 60) return "secondary"
    return "destructive"
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-6">
            <Brain className="h-12 w-12 text-purple-400" />
            <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              AI CV Analyzer
            </h1>
          </div>
          <p className="text-xl text-slate-300 max-w-2xl mx-auto mb-8">
            Upload your resume and get instant AI-powered analysis with detailed insights, improvement suggestions, and
            category scores.
          </p>

          <div className="flex flex-wrap justify-center gap-6 mb-8">
            <div className="flex items-center gap-2 text-slate-300">
              <Brain className="h-5 w-5 text-purple-400" />
              <span>AI-Powered Analysis</span>
            </div>
            <div className="flex items-center gap-2 text-slate-300">
              <Star className="h-5 w-5 text-purple-400" />
              <span>Category Scoring</span>
            </div>
            <div className="flex items-center gap-2 text-slate-300">
              <MessageSquare className="h-5 w-5 text-purple-400" />
              <span>Interactive Interview</span>
            </div>
          </div>
        </div>

        {/* Upload Section */}
        {!analysisResult && !isAnalyzing && (
          <Card className="max-w-2xl mx-auto mb-8 bg-slate-800/50 border-slate-700">
            <CardContent className="p-8">
              <CVDropzone onFileUpload={handleFileUpload} />
            </CardContent>
          </Card>
        )}

        {/* Loading State */}
        {isAnalyzing && <LoadingAnalysis />}

        {/* Error State */}
        {error && (
          <Card className="max-w-2xl mx-auto mb-8 bg-red-900/20 border-red-500/50">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 text-red-400">
                <AlertCircle className="h-6 w-6" />
                <div>
                  <h3 className="font-semibold">Analysis Failed</h3>
                  <p className="text-sm text-red-300">{error}</p>
                </div>
              </div>
              <Button
                onClick={() => {
                  setError(null)
                  setAnalysisResult(null)
                }}
                variant="outline"
                className="mt-4"
              >
                Try Again
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Results */}
        {analysisResult && (
          <div className="space-y-8">
            {/* Final Score Header */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="bg-gradient-to-r from-purple-900/50 to-pink-900/50 border-purple-500/50">
                <CardContent className="p-8 text-center">
                  <div className="flex items-center justify-center gap-4 mb-4">
                    <Award className="h-8 w-8 text-yellow-400" />
                    <h2 className="text-3xl font-bold text-white">Overall CV Score</h2>
                  </div>
                  <div className={`text-6xl font-bold mb-2 ${getScoreColor(analysisResult.final_score)}`}>
                    {analysisResult.final_score}%
                  </div>
                  <Badge variant={getScoreBadgeVariant(analysisResult.final_score)} className="text-lg px-4 py-1">
                    {analysisResult.final_score >= 80
                      ? "Excellent"
                      : analysisResult.final_score >= 60
                        ? "Good"
                        : "Needs Improvement"}
                  </Badge>
                </CardContent>
              </Card>

              {truthScore !== null && (
                <Card className="bg-gradient-to-r from-slate-900/50 to-slate-800/50 border-slate-700">
                  <CardContent className="p-8 text-center">
                    <div className="flex items-center justify-center gap-4 mb-4">
                      <MessageSquare className="h-8 w-8 text-blue-400" />
                      <h2 className="text-3xl font-bold text-white">Interview Truthfulness</h2>
                    </div>
                    <div className={`text-6xl font-bold mb-2 ${getScoreColor(truthScore)}`}>{truthScore}%</div>
                    <Badge variant={getScoreBadgeVariant(truthScore)} className="text-lg px-4 py-1">
                      {truthScore >= 80 ? "Highly Consistent" : truthScore >= 60 ? "Mostly Consistent" : "Inconsistent"}
                    </Badge>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Analysis Tabs */}
            <Card className="bg-slate-800/50 border-slate-700">
              <CardContent className="p-6">
                <Tabs defaultValue="summary" className="w-full">
                  <TabsList className="grid w-full grid-cols-3 bg-slate-700/50">
                    <TabsTrigger value="summary" className="data-[state=active]:bg-purple-600">
                      Summary
                    </TabsTrigger>
                    <TabsTrigger value="scores" className="data-[state=active]:bg-purple-600">
                      Category Scores
                    </TabsTrigger>
                    <TabsTrigger value="interview" className="data-[state=active]:bg-purple-600">
                      Interview
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="summary" className="mt-6">
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 mb-4">
                        <FileText className="h-5 w-5 text-purple-400" />
                        <h3 className="text-xl font-semibold text-white">Professional Summary</h3>
                      </div>
                      <div className="prose prose-invert max-w-none">
                        <p className="text-slate-300 leading-relaxed whitespace-pre-line">{analysisResult.summary}</p>
                      </div>

                      <div className="mt-8">
                        <div className="flex items-center gap-2 mb-4">
                          <Lightbulb className="h-5 w-5 text-purple-400" />
                          <h3 className="text-xl font-semibold text-white">Improvement Suggestions</h3>
                        </div>
                        <div className="prose prose-invert max-w-none">
                          <p className="text-slate-300 leading-relaxed whitespace-pre-line">
                            {analysisResult.improvements}
                          </p>
                        </div>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="scores" className="mt-6">
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 mb-6">
                        <TrendingUp className="h-5 w-5 text-purple-400" />
                        <h3 className="text-xl font-semibold text-white">Category Scores</h3>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {Object.entries(analysisResult.category_scores).map(([category, data]) => (
                          <ScoreCard
                            key={category}
                            category={category}
                            score={data.score}
                            explanation={data.explanation}
                            strengths={data.strengths}
                            gaps={data.gaps}
                          />
                        ))}
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="interview" className="mt-6">
                    <InterviewChatbot
                      cvData={analysisResult.structured_data}
                      onInterviewComplete={handleInterviewComplete}
                    />

                    {truthScore !== null && (
                      <div className="mt-6 p-4 bg-slate-700/50 rounded-lg border border-slate-600">
                        <div className="flex items-center gap-2 mb-3">
                          <MessageSquare className="h-5 w-5 text-purple-400" />
                          <h3 className="text-lg font-semibold text-white">Interview Assessment</h3>
                        </div>
                        <p className="text-slate-300 whitespace-pre-line">{truthFeedback}</p>
                      </div>
                    )}
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>

            {/* New Analysis Button */}
            <div className="text-center">
              <Button
                onClick={() => {
                  setAnalysisResult(null)
                  setError(null)
                  setTruthScore(null)
                  setTruthFeedback("")
                }}
                size="lg"
                className="bg-purple-600 hover:bg-purple-700"
              >
                <Upload className="h-5 w-5 mr-2" />
                Analyze Another CV
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
