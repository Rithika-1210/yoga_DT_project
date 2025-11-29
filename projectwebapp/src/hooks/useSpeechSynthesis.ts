import { useState, useCallback } from 'react'

interface SpeechSynthesisOptions {
  rate?: number
  pitch?: number
  volume?: number
  voice?: SpeechSynthesisVoice | null
}

export function useSpeechSynthesis() {
  const [speaking, setSpeaking] = useState(false)
  const [supported, setSupported] = useState(() => 'speechSynthesis' in window)

  const speak = useCallback((text: string, options: SpeechSynthesisOptions = {}) => {
    if (!supported) {
      console.warn('Speech synthesis not supported')
      return
    }

    // Cancel any ongoing speech
    window.speechSynthesis.cancel()

    const utterance = new SpeechSynthesisUtterance(text)
    
    // Set options
    utterance.rate = options.rate ?? 0.9
    utterance.pitch = options.pitch ?? 1
    utterance.volume = options.volume ?? 1
    
    if (options.voice) {
      utterance.voice = options.voice
    }

    // Event handlers
    utterance.onstart = () => setSpeaking(true)
    utterance.onend = () => setSpeaking(false)
    utterance.onerror = () => setSpeaking(false)

    // Speak
    window.speechSynthesis.speak(utterance)
  }, [supported])

  const cancel = useCallback(() => {
    if (supported) {
      window.speechSynthesis.cancel()
      setSpeaking(false)
    }
  }, [supported])

  const getVoices = useCallback(() => {
    if (!supported) return []
    return window.speechSynthesis.getVoices()
  }, [supported])

  return {
    speak,
    cancel,
    speaking,
    supported,
    getVoices
  }
}