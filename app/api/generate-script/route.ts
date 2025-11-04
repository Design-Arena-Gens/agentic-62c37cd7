import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { topic } = await request.json()

    // Simulate AI script generation
    const script = generateScript(topic)

    return NextResponse.json({ script })
  } catch (error) {
    console.error('Script generation error:', error)
    return NextResponse.json(
      { error: 'Failed to generate script' },
      { status: 500 }
    )
  }
}

function generateScript(topic: string): string {
  const scripts = {
    default: `Hook: Did you know this could change everything?

Main Content: ${topic}

Let me break this down for you. This is absolutely fascinating and here's why it matters.

First, the impact is massive. We're talking game-changing implications that affect millions of people.

Second, the timing couldn't be better. This is happening right now, and you need to know about it.

Third, the future looks incredible. The possibilities are endless and exciting.

Call to Action: Follow for more insights like this!`
  }

  return scripts.default
}
