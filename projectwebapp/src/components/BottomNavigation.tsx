import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { BookOpen, Camera, Upload } from 'lucide-react'

const navItems = [
  {
    path: '/',
    icon: BookOpen,
    label: 'Learn Tadasana'
  },
  {
    path: '/camera',
    icon: Camera,
    label: 'Live Practice'
  },
  {
    path: '/upload',
    icon: Upload,
    label: 'Upload & Analyze'
  }
]

export default function BottomNavigation() {
  const location = useLocation()

  return (
    <nav className="fixed bottom-0 left-1/2 transform -translate-x-1/2 w-full max-w-md bg-white border-t border-gray-100 px-6 py-3 z-50">
      <div className="flex justify-around items-center">
        {navItems.map(({ path, icon: Icon, label }) => {
          const isActive = location.pathname === path
          
          return (
            <Link
              key={path}
              to={path}
              className={`flex flex-col items-center space-y-1 py-2 px-3 rounded-lg transition-all duration-200 ${
                isActive 
                  ? 'text-primary-500 bg-primary-50' 
                  : 'text-gray-500 hover:text-primary-500 hover:bg-gray-50'
              }`}
            >
              <Icon 
                size={24} 
                strokeWidth={isActive ? 2.5 : 2}
                className={`transition-transform duration-200 ${isActive ? 'scale-110' : ''}`}
              />
              <span className={`text-xs font-medium ${isActive ? 'font-semibold' : ''}`}>
                {label}
              </span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}