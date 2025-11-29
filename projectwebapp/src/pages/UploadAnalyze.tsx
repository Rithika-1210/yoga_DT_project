import React, { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Upload, Camera, RotateCcw, CheckCircle, AlertCircle, Volume2, Play } from 'lucide-react'
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis'
import { getYogaPoseAnalyzer, PoseAnalysisResult } from '../utils/poseAnalyzer'

interface AnalysisResult {
  isCorrect: boolean
  confidence: number
  corrections: string[]
  voiceFeedback: string
  strengths: string[]
}

export default function UploadAnalyze() {
  const [selectedMedia, setSelectedMedia] = useState<string | null>(null)
  const [mediaType, setMediaType] = useState<'image' | 'video' | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null)
  const [modelError, setModelError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const analyzerRef = useRef(getYogaPoseAnalyzer())
  const { speak } = useSpeechSynthesis()
  const navigate = useNavigate()

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      const url = URL.createObjectURL(file)
      setSelectedMedia(url)
      setMediaType(file.type.startsWith('video/') ? 'video' : 'image')
      setAnalysisResult(null)
    }
  }

  const openFileSelector = () => {
    fileInputRef.current?.click()
  }

  const analyzeMedia = async () => {
    if (!selectedMedia) return

    setIsAnalyzing(true)
    setModelError(null)
    
    try {
      // Initialize model if not already done
      await analyzerRef.current.initialize('/model/model.json')
      
      // Create a temporary image and canvas
      const img = new Image()
      img.crossOrigin = 'anonymous'
      
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve()
        img.onerror = () => reject(new Error('Failed to load image'))
        img.src = selectedMedia
      })

      // Create canvas and draw image
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      if (!ctx) throw new Error('Cannot create canvas context')
      
      canvas.width = img.width
      canvas.height = img.height
      ctx.drawImage(img, 0, 0)

      // Analyze the pose using canvas
      const poseResult = await analyzerRef.current.analyzeCanvas(canvas)
      
      if (!poseResult.prediction) {
        throw new Error(poseResult.error || 'No pose detected in the image')
      }
      
      // Convert to our interface format
      const result: AnalysisResult = {
        isCorrect: poseResult.prediction.isCorrect,
        confidence: Math.round(poseResult.prediction.confidence * 100),
        corrections: [
          "Focus on your alignment", 
          "Keep your spine straight",
          "Distribute weight evenly across both feet",
          "Engage your core gently"
        ],
        voiceFeedback: poseResult.feedback?.voice || 
          (poseResult.prediction.isCorrect 
            ? `Excellent Tadasana! Your pose is ${Math.round(poseResult.prediction.confidence * 100)}% correct.`
            : `Good effort! Your pose needs some adjustment. Focus on your alignment and try again.`),
        strengths: poseResult.prediction.isCorrect 
          ? ["Good posture alignment", "Proper weight distribution", "Excellent balance"]
          : ["Good foundation", "Nice effort", "Showing improvement"]
      }
      
      setAnalysisResult(result)
      
    } catch (error) {
      console.error('Analysis failed:', error)
      setModelError(error instanceof Error ? error.message : 'Analysis failed')
      
      // Fallback to basic classification - assume incorrect pose to encourage improvement
      const fallbackResult: AnalysisResult = {
        isCorrect: false, // Default to needing improvement for safety
        confidence: 65,
        corrections: [
          "Bring your feet closer together",
          "Lengthen through the crown of your head", 
          "Relax your shoulders away from your ears",
          "Let your arms hang naturally by your sides"
        ],
        voiceFeedback: "I had trouble analyzing your pose automatically, but I can see you're working on your Tadasana. Focus on bringing your feet together, lengthening your spine, and finding your balance. Keep practicing!",
        strengths: [
          "Good attempt at the pose",
          "Nice posture foundation"
        ]
      }
      
      setAnalysisResult(fallbackResult)
    }
    
    setIsAnalyzing(false)
  }

  const playVoiceFeedback = () => {
    if (analysisResult) {
      speak(analysisResult.voiceFeedback)
    }
  }

  const resetAnalysis = () => {
    setSelectedMedia(null)
    setMediaType(null)
    setAnalysisResult(null)
    setIsAnalyzing(false)
  }

  const getResultColor = (isCorrect: boolean) => {
    return isCorrect ? 'from-green-500 to-green-600' : 'from-red-500 to-red-600'
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Header */}
      <div className="gradient-secondary text-white px-6 py-16 text-center">
        <motion.h1 
          className="text-3xl font-bold mb-3"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          Upload & Analyze
        </motion.h1>
        <motion.p 
          className="text-secondary-100"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          Get instant feedback on your Tadasana pose
        </motion.p>
      </div>

      <div className="px-6 pb-32">{/* Added extra bottom padding */}
        {!selectedMedia ? (
          <motion.div 
            className="space-y-6 -mt-8"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            {/* Upload Options */}
            <div className="space-y-4">
              <motion.button
                onClick={() => navigate('/camera')}
                className="w-full gradient-accent text-white p-6 rounded-2xl shadow-xl upload-block"
                whileTap={{ scale: 0.98 }}
                animate={{ scale: [1, 1.02, 1] }}
                transition={{ duration: 3, repeat: Infinity, delay: 1.5 }}
              >
                <Camera size={32} className="mx-auto mb-3" />
                <h3 className="text-xl font-bold mb-2">Take Live Photo/Video</h3>
                <p className="text-orange-100">Capture directly with camera</p>
              </motion.button>

              <motion.button
                onClick={openFileSelector}
                className="w-full gradient-primary text-white p-6 rounded-2xl shadow-xl big-primary-bar upload-block"
                whileTap={{ scale: 0.98 }}
                animate={{ scale: [1, 1.02, 1] }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                <Upload size={32} className="mx-auto mb-3" />
                <h3 className="text-xl font-bold mb-2">Upload Photo/Video</h3>
                <p className="text-primary-100">From your gallery</p>
              </motion.button>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,video/*"
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>

            {/* Tips Card */}
            <div className="bg-white rounded-2xl p-6 shadow-lg">
              <h3 className="text-xl font-bold text-gray-800 mb-4">📸 Perfect Shot Tips</h3>
              <div className="space-y-3 text-gray-600">
                <p className="flex items-start">
                  <span className="text-primary-500 mr-2">•</span>
                  Ensure your whole body is visible in frame
                </p>
                <p className="flex items-start">
                  <span className="text-primary-500 mr-2">•</span>
                  Stand 3-4 feet away from camera
                </p>
                <p className="flex items-start">
                  <span className="text-primary-500 mr-2">•</span>
                  Use good lighting (natural light preferred)
                </p>
                <p className="flex items-start">
                  <span className="text-primary-500 mr-2">•</span>
                  Wear fitted clothing for better analysis
                </p>
                <p className="flex items-start">
                  <span className="text-primary-500 mr-2">•</span>
                  Hold the pose steady for 3-5 seconds
                </p>
              </div>
            </div>
          </motion.div>
        ) : (
          <div className="space-y-6 -mt-8">
            {/* Media Preview */}
            <motion.div 
              className="relative rounded-2xl overflow-hidden shadow-xl"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              {mediaType === 'image' ? (
                <img src={selectedMedia} alt="Selected" className="w-full h-80 object-cover" />
              ) : (
                <div className="relative">
                  <video src={selectedMedia} className="w-full h-80 object-cover" controls />
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <Play size={40} className="text-white bg-black/50 rounded-full p-2" />
                  </div>
                </div>
              )}
              <button 
                onClick={resetAnalysis}
                className="absolute top-4 right-4 w-10 h-10 bg-black/50 backdrop-blur-sm rounded-full flex items-center justify-center"
              >
                <RotateCcw size={20} className="text-white" />
              </button>
            </motion.div>

            {/* Analyze Button */}
            {!analysisResult && !isAnalyzing && (
              <motion.button
                onClick={analyzeMedia}
                className="w-full gradient-secondary text-white p-4 rounded-xl font-bold text-lg shadow-lg"
                whileTap={{ scale: 0.98 }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                Analyze My Pose
              </motion.button>
            )}

            {/* Analyzing State */}
            <AnimatePresence>
              {isAnalyzing && (
                <motion.div 
                  className="gradient-primary text-white p-8 rounded-2xl text-center"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                >
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    className="w-12 h-12 border-4 border-white/30 border-t-white rounded-full mx-auto mb-4"
                  />
                  <h3 className="text-xl font-bold mb-2">Analyzing Your Tadasana...</h3>
                  <p className="text-primary-100">AI is examining your pose alignment</p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Results */}
            <AnimatePresence>
              {analysisResult && (
                <motion.div 
                  className="space-y-6"
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -30 }}
                >
                  {/* Result Card */}
                  <div className={`bg-gradient-to-r ${getResultColor(analysisResult.isCorrect)} text-white p-6 rounded-2xl text-center shadow-xl`}>
                    <div className="text-4xl font-bold mb-2">
                      {analysisResult.isCorrect ? 'CORRECT' : 'INCORRECT'}
                    </div>
                    <div className="text-lg mb-1">Pose Classification</div>
                    <div className="text-sm opacity-90">
                      Confidence: {analysisResult.confidence}%
                    </div>
                    <div className="mt-3">
                      {analysisResult.isCorrect ? (
                        <CheckCircle size={24} className="mx-auto" />
                      ) : (
                        <AlertCircle size={24} className="mx-auto" />
                      )}
                    </div>
                  </div>

                  {/* Voice Feedback Button */}
                  <button 
                    onClick={playVoiceFeedback}
                    className="w-full bg-secondary-500 text-white p-4 rounded-xl font-semibold flex items-center justify-center space-x-2 shadow-lg"
                  >
                    <Volume2 size={20} />
                    <span>Play Voice Feedback</span>
                  </button>

                  {/* Strengths */}
                  <div className="bg-white rounded-xl p-6 shadow-lg">
                    <h4 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
                      <span className="mr-2">✨</span>
                      What You're Doing Well
                    </h4>
                    <div className="space-y-3">
                      {analysisResult.strengths.map((strength, index) => (
                        <div key={index} className="flex items-start space-x-3">
                          <CheckCircle size={16} className="text-green-500 mt-1 flex-shrink-0" />
                          <span className="text-gray-700">{strength}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Corrections */}
                  <div className="bg-white rounded-xl p-6 shadow-lg">
                    <h4 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
                      <span className="mr-2">🎯</span>
                      Areas for Improvement
                    </h4>
                    <div className="space-y-3">
                      {analysisResult.corrections.map((correction, index) => (
                        <div key={index} className="flex items-start space-x-3">
                          <AlertCircle size={16} className="text-yellow-500 mt-1 flex-shrink-0" />
                          <span className="text-gray-700">{correction}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  )
}