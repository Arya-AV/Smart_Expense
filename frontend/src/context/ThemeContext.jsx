import React, { createContext, useContext, useEffect, useState } from 'react'
import { STORAGE_KEYS } from '../utils/constants'

const THEMES = {
  LIGHT: 'light',
  DARK: 'dark',
  SYSTEM: 'system'
}

// Create Context
export const ThemeContext = createContext()

// Theme Provider Component
export const ThemeProvider = ({ 
  children, 
  defaultTheme = THEMES.SYSTEM, 
  storageKey = STORAGE_KEYS.THEME 
}) => {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem(storageKey) || defaultTheme
  })

  useEffect(() => {
    const root = window.document.documentElement
    root.classList.remove(THEMES.LIGHT, THEMES.DARK)

    if (theme === THEMES.SYSTEM) {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches
        ? THEMES.DARK
        : THEMES.LIGHT
      root.classList.add(systemTheme)
      return
    }

    root.classList.add(theme)
  }, [theme])

  const updateTheme = (newTheme) => {
    localStorage.setItem(storageKey, newTheme)
    setTheme(newTheme)
  }

  const toggleTheme = () => {
    const newTheme = theme === THEMES.LIGHT ? THEMES.DARK : THEMES.LIGHT
    updateTheme(newTheme)
  }

  const value = {
    theme,
    setTheme: updateTheme,
    toggleTheme,
    themes: THEMES
  }

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  )
}

// Custom Hook
export const useTheme = () => {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return context
}
