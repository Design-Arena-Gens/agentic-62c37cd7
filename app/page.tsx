'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface Agent {
  id: string
  name: string
  role: string
  status: 'idle' | 'working' | 'completed' | 'error'
  message: string
}

export default function Home() {
  const [topic, setTopic] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [agents, setAgents] = useState<Agent[]>([])
  const [videoUrl, setVideoUrl] = useState('')
  const [error, setError] = useState('')

  const updateAgent = (id: string, updates: Partial<Agent>) => {
    setAgents(prev => prev.map(agent =>
      agent.id === id ? { ...agent, ...updates } : agent
    ))
  }

  const generateShort = async () => {
    if (!topic.trim()) return

    setIsGenerating(true)
    setError('')
    setVideoUrl('')

    const initialAgents: Agent[] = [
      { id: 'script', name: 'Script Writer', role: 'Writing engaging script', status: 'idle', message: '' },
      { id: 'visual', name: 'Visual Director', role: 'Planning visual scenes', status: 'idle', message: '' },
      { id: 'voiceover', name: 'Voice Artist', role: 'Generating voiceover', status: 'idle', message: '' },
      { id: 'video', name: 'Video Editor', role: 'Composing final video', status: 'idle', message: '' },
    ]

    setAgents(initialAgents)

    try {
      // Script Writer Agent
      updateAgent('script', { status: 'working', message: 'Crafting compelling narrative...' })
      const scriptResponse = await fetch('/api/generate-script', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic }),
      })

      if (!scriptResponse.ok) throw new Error('Script generation failed')
      const scriptData = await scriptResponse.json()
      updateAgent('script', { status: 'completed', message: `Script ready: "${scriptData.script.substring(0, 60)}..."` })

      // Visual Director Agent
      updateAgent('visual', { status: 'working', message: 'Creating scene descriptions...' })
      const visualResponse = await fetch('/api/generate-visuals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ script: scriptData.script }),
      })

      if (!visualResponse.ok) throw new Error('Visual generation failed')
      const visualData = await visualResponse.json()
      updateAgent('visual', { status: 'completed', message: `${visualData.scenes.length} scenes created` })

      // Voice Artist Agent
      updateAgent('voiceover', { status: 'working', message: 'Recording voiceover...' })
      const voiceResponse = await fetch('/api/generate-voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ script: scriptData.script }),
      })

      if (!voiceResponse.ok) throw new Error('Voice generation failed')
      const voiceData = await voiceResponse.json()
      updateAgent('voiceover', { status: 'completed', message: 'Voice recording complete' })

      // Video Editor Agent
      updateAgent('video', { status: 'working', message: 'Rendering final video...' })
      const videoResponse = await fetch('/api/generate-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scenes: visualData.scenes,
          audioUrl: voiceData.audioUrl,
          script: scriptData.script
        }),
      })

      if (!videoResponse.ok) throw new Error('Video generation failed')
      const videoData = await videoResponse.json()
      updateAgent('video', { status: 'completed', message: 'Video ready!' })

      setVideoUrl(videoData.videoUrl)

    } catch (err: any) {
      setError(err.message || 'Failed to generate YouTube Short')
      agents.forEach(agent => {
        if (agent.status === 'working') {
          updateAgent(agent.id, { status: 'error', message: 'Generation failed' })
        }
      })
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-black text-white p-8">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-6xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-pink-500 to-yellow-500">
            AI YouTube Shorts Studio
          </h1>
          <p className="text-xl text-gray-300">
            AI Agents working together to create viral content
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 mb-8 border border-white/20"
        >
          <div className="flex gap-4">
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Enter your YouTube Short topic (e.g., 'Top 5 AI trends in 2025')"
              className="flex-1 px-6 py-4 bg-black/40 rounded-xl border border-white/30 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-pink-500 text-lg"
              disabled={isGenerating}
            />
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={generateShort}
              disabled={isGenerating || !topic.trim()}
              className="px-8 py-4 bg-gradient-to-r from-pink-600 to-purple-600 rounded-xl font-bold text-lg disabled:opacity-50 disabled:cursor-not-allowed hover:from-pink-500 hover:to-purple-500 transition-all"
            >
              {isGenerating ? 'Generating...' : 'Generate Short'}
            </motion.button>
          </div>
        </motion.div>

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-red-500/20 border border-red-500 rounded-xl p-4 mb-8"
          >
            <p className="text-red-200">{error}</p>
          </motion.div>
        )}

        <AnimatePresence>
          {agents.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8"
            >
              {agents.map((agent, index) => (
                <motion.div
                  key={agent.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`p-6 rounded-xl border-2 ${
                    agent.status === 'completed'
                      ? 'bg-green-500/20 border-green-500'
                      : agent.status === 'working'
                      ? 'bg-blue-500/20 border-blue-500 animate-pulse'
                      : agent.status === 'error'
                      ? 'bg-red-500/20 border-red-500'
                      : 'bg-white/10 border-white/30'
                  }`}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`w-3 h-3 rounded-full ${
                      agent.status === 'completed'
                        ? 'bg-green-500'
                        : agent.status === 'working'
                        ? 'bg-blue-500 animate-ping'
                        : agent.status === 'error'
                        ? 'bg-red-500'
                        : 'bg-gray-500'
                    }`} />
                    <h3 className="text-xl font-bold">{agent.name}</h3>
                  </div>
                  <p className="text-gray-400 mb-2">{agent.role}</p>
                  {agent.message && (
                    <p className="text-sm text-gray-300">{agent.message}</p>
                  )}
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {videoUrl && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20"
          >
            <h2 className="text-3xl font-bold mb-6 text-center">Your YouTube Short is Ready! 🎉</h2>
            <div className="aspect-[9/16] max-w-md mx-auto bg-black rounded-xl overflow-hidden">
              <video
                src={videoUrl}
                controls
                className="w-full h-full"
                poster="/thumbnail.jpg"
              />
            </div>
            <div className="mt-6 flex gap-4 justify-center">
              <a
                href={videoUrl}
                download
                className="px-6 py-3 bg-gradient-to-r from-green-600 to-teal-600 rounded-xl font-bold hover:from-green-500 hover:to-teal-500 transition-all"
              >
                Download Video
              </a>
              <button
                onClick={() => {
                  setAgents([])
                  setVideoUrl('')
                  setTopic('')
                }}
                className="px-6 py-3 bg-white/20 rounded-xl font-bold hover:bg-white/30 transition-all"
              >
                Create Another
              </button>
            </div>
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mt-12 text-center text-gray-400"
        >
          <p className="mb-2">Powered by AI Agents</p>
          <div className="flex justify-center gap-4 text-sm">
            <span>✨ Script Generation</span>
            <span>🎨 Visual Creation</span>
            <span>🎙️ AI Voice</span>
            <span>🎬 Video Editing</span>
          </div>
        </motion.div>
      </div>
    </main>
  )
}
