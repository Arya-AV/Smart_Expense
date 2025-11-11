import { useState, useEffect } from 'react'

const useViewport = () => {
  const [viewport, setViewport] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 0,
    height: typeof window !== 'undefined' ? window.innerHeight : 0
  })

  useEffect(() => {
    const handleResize = () => {
      setViewport({
        width: window.innerWidth,
        height: window.innerHeight
      })
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // Helper functions for responsive breakpoints
  const isMobile = viewport.width < 640
  const isTablet = viewport.width >= 640 && viewport.width < 1024
  const isDesktop = viewport.width >= 1024
  const isLargeDesktop = viewport.width >= 1440

  return {
    width: viewport.width,
    height: viewport.height,
    isMobile,
    isTablet,
    isDesktop,
    isLargeDesktop
  }
}

export default useViewport
