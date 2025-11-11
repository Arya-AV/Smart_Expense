import React, { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { MicIcon, Square, Volume2, AlertCircle } from 'lucide-react'
import { useNotification } from '../../context/NotificationContext'
import Button from '../ui/Button'

const VoiceInput = ({ onResult, disabled = false }) => {
  const [isListening, setIsListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [interimTranscript, setInterimTranscript] = useState('')
  const [isSupported, setIsSupported] = useState(false)
  const recognitionRef = useRef(null)
  const restartTimeoutRef = useRef(null)
  const { showError, showSuccess } = useNotification()

  useEffect(() => {
    // ✅ Check browser support
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    
    if (SpeechRecognition) {
      setIsSupported(true)
      
      // Initialize recognition
      const recognition = new SpeechRecognition()
      
      // ✅ CRITICAL: Proper configuration
      recognition.continuous = true
      recognition.interimResults = true
      recognition.lang = 'en-IN'
      recognition.maxAlternatives = 1
      
      // ✅ Event handlers
      recognition.onstart = () => {
        console.log('🎤 Voice recognition started')
        setIsListening(true)
      }
      
      recognition.onend = () => {
        console.log('🎤 Voice recognition ended')
        setIsListening(false)
        
        // ✅ Auto-restart for continuous listening (optional)
        if (recognitionRef.current && recognitionRef.current.shouldRestart) {
          console.log('🔄 Restarting voice recognition...')
          restartTimeoutRef.current = setTimeout(() => {
            try {
              recognitionRef.current.start()
            } catch (error) {
              console.error('Failed to restart recognition:', error)
            }
          }, 100)
        }
      }
      
      recognition.onerror = (event) => {
        console.error('🎤 Speech recognition error:', event.error)
        setIsListening(false)
        
        switch (event.error) {
          case 'not-allowed':
          case 'service-not-allowed':
            showError('Microphone access denied. Please allow microphone access and try again.')
            break
          case 'no-speech':
            console.log('No speech detected, continuing...')
            break
          case 'network':
            showError('Network error. Please check your internet connection.')
            break
          case 'audio-capture':
            showError('No microphone found or microphone error.')
            break
          default:
            showError(`Speech recognition error: ${event.error}`)
        }
      }
      
      recognition.onresult = (event) => {
        let interimTranscript = ''
        let finalTranscript = ''
        
        // ✅ Process all results
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript
          
          if (event.results[i].isFinal) {
            finalTranscript += transcript
          } else {
            interimTranscript += transcript
          }
        }
        
        // Update states
        setInterimTranscript(interimTranscript)
        
        if (finalTranscript) {
          console.log('🎤 Final transcript:', finalTranscript)
          const newFullTranscript = transcript + finalTranscript
          setTranscript(newFullTranscript)
          
          // ✅ Process the final transcript
          processTranscript(finalTranscript.trim())
        }
      }
      
      recognitionRef.current = recognition
    } else {
      setIsSupported(false)
      showError('Speech recognition not supported in this browser. Please use Chrome, Edge, or Safari.')
    }
    
    // Cleanup
    return () => {
      if (restartTimeoutRef.current) {
        clearTimeout(restartTimeoutRef.current)
      }
      if (recognitionRef.current) {
        recognitionRef.current.shouldRestart = false
        recognitionRef.current.stop()
      }
    }
  }, [])

  const processTranscript = async (finalText) => {
    if (!finalText || finalText.length < 3) return
    
    try {
      // ✅ Call the parent's onResult function
      await onResult(finalText)
      showSuccess('Voice input processed successfully!')
      
      // Stop listening after processing
      stopListening()
    } catch (error) {
      console.error('Failed to process voice input:', error)
      showError('Failed to process voice input')
    }
  }

  const startListening = async () => {
    if (!recognitionRef.current || isListening) return
    
    try {
      // ✅ Request microphone permission first
      await navigator.mediaDevices.getUserMedia({ audio: true })
      
      // Clear previous transcripts
      setTranscript('')
      setInterimTranscript('')
      
      // Start recognition
      recognitionRef.current.shouldRestart = false // Don't auto-restart for manual start
      recognitionRef.current.start()
      
    } catch (error) {
      console.error('Microphone access error:', error)
      showError('Please allow microphone access to use voice input')
    }
  }

  const stopListening = () => {
    if (!recognitionRef.current) return
    
    // Clear restart timeout
    if (restartTimeoutRef.current) {
      clearTimeout(restartTimeoutRef.current)
    }
    
    // Stop recognition
    recognitionRef.current.shouldRestart = false
    recognitionRef.current.stop()
    setIsListening(false)
  }

  if (!isSupported) {
    return (
      <div className="text-center p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
        <AlertCircle size={24} className="mx-auto text-red-500 mb-2" />
        <p className="text-sm text-red-600 dark:text-red-400">
          Voice input not supported in this browser
        </p>
        <p className="text-xs text-red-500 mt-1">
          Please use Chrome, Edge, or Safari
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center space-y-4">
      {/* Main Voice Button */}
      <motion.div
        animate={isListening ? { scale: [1, 1.1, 1], opacity: [1, 0.8, 1] } : {}}
        transition={{ duration: 1.5, repeat: isListening ? Infinity : 0 }}
        className="relative"
      >
        <Button
          variant={isListening ? 'danger' : 'primary'}
          size="lg"
          disabled={disabled}
          onClick={isListening ? stopListening : startListening}
          className="relative overflow-hidden px-8 py-4"
          icon={isListening ? <Square size={24} /> : <MicIcon size={24} />}
        >
          {isListening ? 'Stop Recording' : 'Start Voice Input'}
        </Button>

        {/* Pulse animation when listening */}
        {isListening && (
          <motion.div
            initial={{ scale: 0.8, opacity: 0.7 }}
            animate={{ scale: 2, opacity: 0 }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute inset-0 rounded-full bg-red-400 -z-10"
          />
        )}
      </motion.div>

      {/* Status and Instructions */}
      <div className="text-center max-w-md">
        <div className="flex items-center justify-center space-x-2 mb-2">
          {isListening && (
            <Volume2 size={16} className="text-green-500 animate-bounce" />
          )}
          <p className="text-sm font-medium">
            {isListening ? 'Listening... Speak now!' : 'Click to start voice input'}
          </p>
        </div>
        
        <p className="text-xs text-gray-600 dark:text-gray-400">
          Try saying: "I spent 200 rupees on groceries" or "50 rs for lunch"
        </p>
      </div>

      {/* Voice Wave Animation */}
      {isListening && (
        <div className="flex items-center space-x-1">
          {[...Array(7)].map((_, i) => (
            <motion.div
              key={i}
              animate={{
                height: [8, 32, 8],
                backgroundColor: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#3b82f6']
              }}
              transition={{
                duration: 1.2,
                repeat: Infinity,
                delay: i * 0.1
              }}
              className="w-1 bg-primary-500 rounded-full"
            />
          ))}
        </div>
      )}

      {/* Transcript Display */}
      {(transcript || interimTranscript) && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md p-4 bg-gray-100 dark:bg-gray-800 rounded-lg"
        >
          <div className="text-sm text-gray-600 dark:text-gray-400 mb-2 flex items-center">
            <Volume2 size={14} className="mr-1" />
            Voice Input:
          </div>
          <div className="text-gray-900 dark:text-white">
            {transcript}
            <span className="text-gray-500 italic">{interimTranscript}</span>
          </div>
        </motion.div>
      )}
    </div>
  )
}

export default VoiceInput
