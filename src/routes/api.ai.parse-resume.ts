import { createFileRoute } from '@tanstack/react-router'
import { PDFParse } from 'pdf-parse'
import { parseResumeText } from '#/lib/resume-parser'

export const Route = createFileRoute('/api/ai/parse-resume')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const formData = await request.formData()
          const entry = formData.get('file')
          const file = entry instanceof File ? entry : null

          if (!file || file.type !== 'application/pdf') {
            return new Response(
              JSON.stringify({ error: 'PDF file is required' }),
              {
                status: 400,
                headers: { 'Content-Type': 'application/json' },
              }
            )
          }

          const buffer = Buffer.from(await file.arrayBuffer())
          const parser = new PDFParse({ data: buffer })
          const pdfResult = await parser.getText()
          await parser.destroy()
          const extractedText = pdfResult.text

          if (!extractedText || extractedText.trim().length < 10) {
            return new Response(
              JSON.stringify({
                error: 'Could not extract sufficient text from PDF',
              }),
              {
                status: 400,
                headers: { 'Content-Type': 'application/json' },
              }
            )
          }

          const profile = parseResumeText(extractedText)

          return new Response(JSON.stringify({ profile }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          })
        } catch (error: unknown) {
          const message = error instanceof Error ? error.message : 'Failed to parse resume'
          console.error('Parse resume error:', error)
          return new Response(
            JSON.stringify({ error: message }),
            {
              status: 500,
              headers: { 'Content-Type': 'application/json' },
            }
          )
        }
      },
    },
  },
})
