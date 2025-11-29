import React, { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Camera, RotateCcw, X } from 'lucide-react'

export default function LiveCamera() {
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user')
  const [hasPermission, setHasPermission] = useState<boolean | null>(null)
  const [error, setError] = useState<string>('')
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop())
      }
    }
  }, [stream])

  const requestCamera = async () => {
    try {
      console.log('📱 Requesting camera access...')
      setError('')

      // Warn if not secure context (most mobile browsers require HTTPS or localhost)
      const isSecure = window.isSecureContext || window.location.protocol === 'https:' || window.location.hostname === 'localhost'
      if (!isSecure) {
        setError('Camera requires a secure context (HTTPS) or localhost. Open with https or use USB debugging/localhost.')
        console.warn('⚠️ Not a secure context. Many browsers block camera on http over LAN.')
      }
      
      // Enhanced browser support check with fallbacks
      let getUserMedia = null
      
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        // Modern browsers
        getUserMedia = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices)
        console.log('✅ Using modern navigator.mediaDevices.getUserMedia')
      } else if ((navigator as any).getUserMedia) {
        // Older browsers
        getUserMedia = (navigator as any).getUserMedia.bind(navigator)
        console.log('✅ Using legacy navigator.getUserMedia')
      } else if ((navigator as any).webkitGetUserMedia) {
        // Webkit browsers
        getUserMedia = (navigator as any).webkitGetUserMedia.bind(navigator)
        console.log('✅ Using webkit getUserMedia')
      } else if ((navigator as any).mozGetUserMedia) {
        // Firefox
        getUserMedia = (navigator as any).mozGetUserMedia.bind(navigator)
        console.log('✅ Using moz getUserMedia')
      }
      
      if (!getUserMedia) {
        throw new Error('Camera API not available in this browser. Please try Chrome, Firefox, Safari, or Edge.')
      }

      // Use the simplest possible constraints
      const constraints = {
        video: true,
        audio: false
      }

      console.log('📋 Using basic constraints:', constraints)
      
      // Try to get media stream
      const mediaStream = await new Promise<MediaStream>((resolve, reject) => {
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          // Modern promise-based API
          navigator.mediaDevices.getUserMedia(constraints)
            .then(resolve)
            .catch(reject)
        } else {
          // Legacy callback-based API
          getUserMedia(constraints, resolve, reject)
        }
      })
      
      console.log('✅ Camera access granted!')
      setStream(mediaStream)
      setHasPermission(true)
      
      // Assign stream to video element
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream
        videoRef.current.muted = true
        videoRef.current.playsInline = true
        videoRef.current.autoplay = true
        
        // Start playback
        videoRef.current.play().catch((playError) => {
          console.warn('Auto-play failed, waiting for user interaction:', playError)
        })
      }
      
    } catch (err) {
      console.error('❌ Camera access failed:', err)
      setHasPermission(false)
      
      if (err instanceof DOMException) {
        switch (err.name) {
          case 'NotAllowedError':
            setError('Camera permission denied. Please allow camera access in your browser settings and try again.')
            break
          case 'NotFoundError':
            setError('No camera found on this device.')
            break
          case 'NotReadableError':
            setError('Camera is being used by another application.')
            break
          default:
            setError(`Camera error: ${err.message}`)
        }
      } else {
        setError(err instanceof Error ? err.message : 'Unknown camera error')
      }
    }
  }

  const switchCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop())
    }
    setFacingMode(prev => prev === 'user' ? 'environment' : 'user')
    setStream(null)
    // Restart with new facing mode
    setTimeout(() => requestCamera(), 100)
  }

  const capturePhoto = () => {
    if (!videoRef.current) return
    
    // Simple photo capture feedback
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('2d')
    if (!context) return
    
    canvas.width = videoRef.current.videoWidth
    canvas.height = videoRef.current.videoHeight
    context.drawImage(videoRef.current, 0, 0)
    
    // Convert to blob and provide feedback
    canvas.toBlob((blob) => {
      if (blob) {
        const url = URL.createObjectURL(blob)
        console.log('📸 Photo captured:', url)
        alert('📸 Photo captured successfully!')
        // You could save or process the image here
        URL.revokeObjectURL(url)
      }
    })
  }

  const debugBrowserSupport = () => {
    const support = {
      'navigator exists': !!navigator,
      'mediaDevices exists': !!(navigator.mediaDevices),
      'getUserMedia exists': !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia),
      'legacy getUserMedia': !!((navigator as any).getUserMedia),
      'webkit getUserMedia': !!((navigator as any).webkitGetUserMedia),
      'moz getUserMedia': !!((navigator as any).mozGetUserMedia),
      'HTTPS': window.location.protocol === 'https:',
      'localhost': window.location.hostname === 'localhost',
      'user agent': navigator.userAgent.substring(0, 50)
    }
    
    console.log('🔍 Browser Support Debug:', support)
    
    const supportText = Object.entries(support)
      .map(([key, value]) => `${key}: ${value}`)
      .join('\n')
      
    alert(`🔍 Browser Support Info:\n\n${supportText}`)
  }

  // Camera permission request UI
  if (hasPermission === null || hasPermission === false) {
    return (
      <div className="min-h-screen gradient-primary flex items-center justify-center p-6">
        <motion.div 
          className="text-center text-white max-w-md"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Camera size={80} className="mx-auto mb-6 opacity-80" />
          <h2 className="text-2xl font-bold mb-4">Camera Access Required</h2>
          <p className="text-white/80 mb-6 leading-relaxed">
            We need access to your camera to provide real-time pose analysis
          </p>
          
          {error && (
            <div className="bg-red-500/20 border border-red-500/30 rounded-lg p-4 mb-6">
              <p className="text-red-100 text-sm">{error}</p>
            </div>
          )}
          
          <button 
            onClick={requestCamera}
            className="mobile-button gradient-success text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-200 capture-button mb-4"
          >
            📱 Enable Camera
          </button>
          
          <button 
            onClick={debugBrowserSupport}
            className="mobile-button bg-blue-600 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-200"
          >
            🔍 Debug Browser Support
          </button>
          
          <div className="mt-6 text-xs text-white/60">
            <p>Troubleshooting:</p>
            <ul className="text-left mt-2 space-y-1">
              <li>• Make sure no other apps are using your camera</li>
              <li>• Check browser permissions for this site</li>
              <li>• Try refreshing the page</li>
            </ul>
          </div>
        </motion.div>
      </div>
    )
  }

  // Main camera interface
  return (
    <div className="relative h-screen bg-black overflow-hidden">
      {/* Video Stream */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="absolute inset-0 w-full h-full object-cover"
        onLoadedMetadata={() => {
          console.log('📹 Video loaded')
          if (videoRef.current) {
            videoRef.current.play().catch(console.error)
          }
        }}
      />

      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-10 camera-overlay">
        <div className="pt-12 pb-6 px-6 text-center">
          <h1 className="text-white text-xl font-bold">Live Camera</h1>
          <p className="text-white/80 text-sm mt-1">Camera is active</p>
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="absolute bottom-0 left-0 right-0 camera-overlay">
        <div className="p-6">
          <div className="flex items-center justify-center space-x-8">
            {/* Switch Camera */}
            <button 
              onClick={switchCamera}
              className="camera-button glass rounded-full flex items-center justify-center active:bg-white/20 touch-button"
            >
              <RotateCcw size={24} className="text-white" />
            </button>
            
            {/* Capture Photo */}
            <motion.button 
              onClick={capturePhoto}
              className="capture-button main-capture-button flex items-center justify-center shadow-2xl gradient-danger"
              whileTap={{ scale: 0.95 }}
            >
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                <Camera size={32} className="text-white" />
              </div>
            </motion.button>
          </div>
          
          <div className="mt-6 text-center">
            <p className="text-white/60 text-sm">Tap the red button to capture</p>
          </div>
        </div>
      </div>

      {/* Back Button */}
      <button 
        onClick={() => window.history.back()}
        className="absolute top-12 right-6 z-20 w-10 h-10 glass rounded-full flex items-center justify-center"
      >
        <X size={20} className="text-white" />
      </button>
    </div>
  )
}