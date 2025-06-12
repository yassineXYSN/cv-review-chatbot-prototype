import { type NextRequest, NextResponse } from "next/server"

// Mock analysis function - replace with your actual CV analysis logic
async function analyzeCVFile(file: File) {
  // Simulate processing time
  await new Promise((resolve) => setTimeout(resolve, 2000))

  // Mock analysis results with more realistic scoring
  const categories = [
    "Software Development",
    "Data Science",
    "DevOps",
    "UI/UX Design",
    "Project Management",
    "Digital Marketing",
    "Cybersecurity",
    "Business Analysis",
  ]

  // Generate more realistic scores (not all 50%)
  const categoryScores: Record<string, any> = {}
  let totalScore = 0

  categories.forEach((category, index) => {
    // Generate varied scores based on category relevance
    const baseScore = Math.floor(Math.random() * 40) + 30 // 30-70 base
    const relevanceBonus = index < 3 ? Math.floor(Math.random() * 30) : 0 // Boost first 3 categories
    const score = Math.min(baseScore + relevanceBonus, 100)

    totalScore += score

    categoryScores[category] = {
      score,
      explanation: `Based on the CV analysis, this candidate shows ${score >= 70 ? "strong" : score >= 50 ? "moderate" : "limited"} alignment with ${category} requirements.`,
      strengths: [
        "Relevant technical skills identified",
        "Good educational background",
        "Practical experience demonstrated",
      ].slice(0, Math.floor(Math.random() * 3) + 1),
      gaps: [
        "Could benefit from additional certifications",
        "More hands-on project experience needed",
        "Industry-specific knowledge could be expanded",
      ].slice(0, Math.floor(Math.random() * 3) + 1),
    }
  })

  const finalScore = Math.round(totalScore / categories.length)

  return {
    summary: `This candidate presents a well-structured CV with ${finalScore >= 70 ? "strong" : finalScore >= 50 ? "solid" : "developing"} professional qualifications. The resume demonstrates relevant experience and skills across multiple domains, with particular strength in technical areas. The candidate shows a good balance of educational background and practical experience, making them a competitive applicant for various roles.`,

    improvements: `**CRITICAL IMPROVEMENTS:**
• Quantify achievements with specific metrics and numbers
• Add more recent certifications and training
• Include links to portfolio or project demonstrations

**CONTENT ENHANCEMENTS:**
• Expand on leadership and team collaboration experiences  
• Add more industry-specific keywords for ATS optimization
• Include volunteer work or side projects that demonstrate passion

**TECHNICAL OPTIMIZATIONS:**
• Ensure consistent formatting throughout the document
• Use action verbs to start each bullet point
• Optimize for applicant tracking systems with proper formatting`,

    skills_analysis: `**Current Skill Assessment:** The candidate demonstrates a diverse skill set with good technical foundations. The breadth of skills indicates adaptability and continuous learning.

**Market Demand Analysis:** Skills align well with current market trends, particularly in technology and digital transformation areas.

**Trending Skills Missing:** Consider adding cloud computing, AI/ML basics, and agile methodologies to stay competitive.

**Learning Recommendations:** 
• Complete AWS or Azure cloud certifications
• Learn modern frameworks and tools in your field
• Develop soft skills through leadership courses`,

    interview_prep: `**Likely Interview Questions:**
1. "Tell me about your most challenging project and how you overcame obstacles"
2. "How do you stay updated with industry trends and technologies?"
3. "Describe a time when you had to work with a difficult team member"

**STAR Method Examples:**
• Use your project management experience to demonstrate leadership
• Highlight problem-solving skills from technical challenges
• Show adaptability through career transitions or learning new skills

**Technical Preparation:**
Review fundamental concepts in your field and be ready to discuss specific technologies mentioned in your CV.`,

    category_scores: categoryScores,
    final_score: finalScore,
    structured_data: {
      contact_info: {
        name: "Sample Candidate",
        email: "candidate@example.com",
      },
    },
  }
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get("file") as File

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    // Validate file type
    const allowedTypes = ["application/pdf", "image/jpeg", "image/png", "image/jpg"]
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ error: "Invalid file type. Please upload PDF, JPG, or PNG files." }, { status: 400 })
    }

    // Validate file size (10MB limit)
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: "File too large. Please upload files smaller than 10MB." }, { status: 400 })
    }

    const result = await analyzeCVFile(file)
    return NextResponse.json(result)
  } catch (error) {
    console.error("CV analysis error:", error)
    return NextResponse.json({ error: "Analysis failed. Please try again." }, { status: 500 })
  }
}
