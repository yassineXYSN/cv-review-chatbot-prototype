# CV review and interview chatbot (UI prototype)

A clickable Next.js prototype: drop in a CV, see a score card, then practise with an interview chatbot. The code was generated with v0.

**What is real and what is not:** the chat and its answer evaluation call GPT-4o. The CV scores are placeholder data, generated at random in `app/api/analyze-cv/route.ts`. For an analyzer that really reads the CV, see [AI-CV-Analiser-web-app](https://github.com/yassineXYSN/AI-CV-Analiser-web-app).

## Run it

```bash
pnpm install
OPENAI_API_KEY=your-key pnpm dev      # http://localhost:3000
```

| Path | Role |
| --- | --- |
| `app/actions/` | Chat and answer evaluation |
| `app/api/analyze-cv/` | Placeholder CV analysis |
| `components/` | Drop zone, score card, interview chat |

## Stack

Next.js, TypeScript, Vercel AI SDK, Tailwind CSS
