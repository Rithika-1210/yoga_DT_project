import React, { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { CheckCircle, ArrowRight } from 'lucide-react'

export default function LearnTadasana() {
  const heroRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('animate-fade-in')
          }
        })
      },
      { threshold: 0.1 }
    )

    const elements = document.querySelectorAll('.observe-fade')
    elements.forEach((el) => observer.observe(el))

    return () => observer.disconnect()
  }, [])

  const steps = [
    {
      number: 1,
      title: 'Stand with feet together',
      description: 'Place your feet parallel, touching at heels and big toes. Feel grounded.',
      color: 'bg-primary-500',
    },
    {
      number: 2,
      title: 'Distribute weight evenly',
      description: 'Balance weight across both feet, engaging all four corners.',
      color: 'bg-blue-500',
    },
    {
      number: 3,
      title: 'Engage your legs',
      description: 'Lift kneecaps by engaging quadriceps, creating strength.',
      color: 'bg-secondary-500',
    },
    {
      number: 4,
      title: 'Lengthen your spine',
      description: 'Reach crown toward ceiling, creating space between vertebrae.',
      color: 'bg-accent-500',
    },
    {
      number: 5,
      title: 'Relax your arms',
      description: 'Arms hang naturally, palms forward, shoulders relaxed.',
      color: 'bg-red-500',
    },
    {
      number: 6,
      title: 'Breathe deeply',
      description: 'Maintain pose for 30 seconds to 1 minute with deep breaths.',
      color: 'bg-green-500',
    },
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <motion.div 
        ref={heroRef}
        className="gradient-primary text-white px-6 py-16 text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <motion.h1 
          className="text-4xl font-bold mb-3 tracking-tight"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          Tadasana
        </motion.h1>
        <motion.p 
          className="text-xl text-primary-100 mb-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
        >
          Mountain Pose
        </motion.p>
        <motion.p 
          className="text-primary-100 max-w-sm mx-auto leading-relaxed"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
        >
          The foundation of all standing poses. Master perfect alignment and find your center.
        </motion.p>
      </motion.div>

      {/* Reference Image */}
      <motion.div 
        className="px-6 -mt-8 mb-8 observe-fade"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, delay: 0.8 }}
      >
        <div className="relative rounded-2xl overflow-hidden shadow-2xl">
          <img
            src="https://images.pexels.com/photos/4056723/pexels-photo-4056723.jpeg?auto=compress&cs=tinysrgb&w=800"
            alt="Perfect Tadasana Alignment"
            className="w-full h-80 object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          <div className="absolute bottom-4 left-4 right-4">
            <p className="text-white text-lg font-semibold text-center">
              Perfect Tadasana Alignment
            </p>
          </div>
        </div>
      </motion.div>

      {/* Benefits Section */}
      <motion.div 
        className="px-6 mb-8 observe-fade"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 1 }}
      >
        <div className="bg-white rounded-2xl p-6 shadow-lg">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Why Practice Tadasana?</h2>
          <div className="space-y-4">
            {[
              'Improves posture and body awareness',
              'Strengthens legs and core muscles',
              'Enhances balance and stability',
              'Calms mind and reduces stress',
              'Foundation for all standing poses',
              'Increases focus and concentration',
              'Improves circulation throughout the body',
              'Develops proper breathing patterns',
              'Builds confidence and inner strength'
            ].map((benefit, index) => (
              <motion.div 
                key={index}
                className="flex items-center space-x-3"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 1.2 + index * 0.1 }}
              >
                <CheckCircle size={20} className="text-green-500 flex-shrink-0" />
                <span className="text-gray-700">{benefit}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Detailed Instructions */}
      <div className="px-6 mb-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">Complete Tadasana Guide</h2>
        
        {/* Sanskrit & Meaning */}
        <motion.div 
          className="bg-gradient-to-r from-primary-50 to-blue-50 rounded-2xl p-6 mb-6 observe-fade"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.5 }}
        >
          <h3 className="text-xl font-bold text-gray-800 mb-4">🕉️ Sanskrit & Meaning</h3>
          <div className="space-y-3">
            <p className="text-gray-700"><strong>Sanskrit:</strong> ताडासन (Tadasana)</p>
            <p className="text-gray-700"><strong>Pronunciation:</strong> ta-DA-sa-na</p>
            <p className="text-gray-700"><strong>Meaning:</strong> "Tada" = Mountain, "Asana" = Pose</p>
            <p className="text-gray-600 italic">The pose embodies the strength, stability, and stillness of a mountain.</p>
          </div>
        </motion.div>

        {/* Preparation */}
        <motion.div 
          className="bg-white rounded-2xl p-6 shadow-lg mb-6 observe-fade"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.6 }}
        >
          <h3 className="text-xl font-bold text-gray-800 mb-4">🧘‍♀️ Preparation</h3>
          <div className="space-y-3 text-gray-700">
            <p>• Find a quiet, flat surface with enough space around you</p>
            <p>• Wear comfortable, fitted clothing that allows free movement</p>
            <p>• Practice barefoot for better connection with the ground</p>
            <p>• Remove any distractions and focus on your breath</p>
            <p>• Start with a few deep breaths to center yourself</p>
          </div>
        </motion.div>

        {/* Contraindications */}
        <motion.div 
          className="bg-red-50 rounded-2xl p-6 shadow-lg mb-6 observe-fade"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.7 }}
        >
          <h3 className="text-xl font-bold text-red-800 mb-4">⚠️ Precautions</h3>
          <div className="space-y-3 text-red-700">
            <p>• Avoid if you have severe headaches or migraines</p>
            <p>• Be cautious with low blood pressure (may cause dizziness)</p>
            <p>• If pregnant, practice with feet hip-width apart</p>
            <p>• Those with balance issues should practice near a wall</p>
            <p>• Stop if you feel dizzy or uncomfortable</p>
          </div>
        </motion.div>

        {/* Breathing Pattern */}
        <motion.div 
          className="bg-blue-50 rounded-2xl p-6 shadow-lg mb-6 observe-fade"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.8 }}
        >
          <h3 className="text-xl font-bold text-blue-800 mb-4">🌬️ Breathing Pattern</h3>
          <div className="space-y-3 text-blue-700">
            <p><strong>Inhale:</strong> As you lengthen your spine and lift through the crown</p>
            <p><strong>Exhale:</strong> As you ground down through your feet and engage your legs</p>
            <p><strong>Rhythm:</strong> Maintain slow, deep, even breaths throughout</p>
            <p><strong>Focus:</strong> Use breath to maintain stability and presence</p>
            <p><strong>Duration:</strong> Hold for 5-10 breaths, gradually increasing</p>
          </div>
        </motion.div>

        {/* Variations */}
        <motion.div 
          className="bg-purple-50 rounded-2xl p-6 shadow-lg mb-6 observe-fade"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.9 }}
        >
          <h3 className="text-xl font-bold text-purple-800 mb-4">🔄 Variations</h3>
          <div className="space-y-4">
            <div>
              <h4 className="font-semibold text-purple-700 mb-2">For Beginners:</h4>
              <p className="text-purple-600">• Stand with feet hip-width apart for better balance</p>
              <p className="text-purple-600">• Practice against a wall for support</p>
            </div>
            <div>
              <h4 className="font-semibold text-purple-700 mb-2">Advanced:</h4>
              <p className="text-purple-600">• Close your eyes to challenge balance</p>
              <p className="text-purple-600">• Raise arms overhead (Urdhva Hastasana)</p>
            </div>
            <div>
              <h4 className="font-semibold text-purple-700 mb-2">Therapeutic:</h4>
              <p className="text-purple-600">• Use blocks between thighs to engage inner legs</p>
              <p className="text-purple-600">• Practice with back against wall for spinal alignment</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Steps Section */}
      <div className="px-6 mb-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">Step-by-Step Guide</h2>
        <div className="space-y-4">
          {steps.map((step, index) => (
            <motion.div
              key={step.number}
              className="bg-white rounded-xl p-5 shadow-md flex items-center space-x-4 observe-fade"
              initial={{ opacity: 0, x: index % 2 === 0 ? -30 : 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 1.4 + index * 0.1 }}
            >
              <div className={`w-12 h-12 ${step.color} rounded-full flex items-center justify-center flex-shrink-0`}>
                <span className="text-white font-bold text-lg">{step.number}</span>
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-800 mb-1">{step.title}</h3>
                <p className="text-gray-600 text-sm leading-relaxed">{step.description}</p>
              </div>
              <ArrowRight size={20} className="text-gray-400 flex-shrink-0" />
            </motion.div>
          ))}
        </div>
      </div>

      {/* Alignment Points */}
      <div className="px-6 pb-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">Key Alignment Points</h2>
        <div className="grid grid-cols-2 gap-4">
          {[
            { part: 'Feet', alignment: 'Parallel & Grounded', color: 'bg-primary-500' },
            { part: 'Legs', alignment: 'Strong & Engaged', color: 'bg-blue-500' },
            { part: 'Pelvis', alignment: 'Neutral Position', color: 'bg-secondary-500' },
            { part: 'Spine', alignment: 'Long & Natural', color: 'bg-accent-500' },
            { part: 'Shoulders', alignment: 'Relaxed Down', color: 'bg-red-500' },
            { part: 'Arms', alignment: 'Natural Hang', color: 'bg-green-500' },
          ].map((item, index) => (
            <motion.div 
              key={index}
              className="bg-white rounded-xl p-4 shadow-md text-center observe-fade"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 2 + index * 0.1 }}
            >
              <div className={`w-4 h-4 ${item.color} rounded-full mx-auto mb-3`} />
              <h4 className="font-semibold text-gray-800 mb-1">{item.part}</h4>
              <p className="text-gray-600 text-sm">{item.alignment}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}