import React from 'react'
import { motion } from 'framer-motion'

const SlideUp = ({ 
  children, 
  delay = 0, 
  duration = 0.5,
  className = ''
}) => {
  return (
    <motion.div
      initial={{
        opacity: 0,
        y: 50,
        scale: 0.98
      }}
      animate={{
        opacity: 1,
        y: 0,
        scale: 1
      }}
      transition={{
        type: "spring",
        stiffness: 100,
        damping: 15,
        delay,
        duration
      }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

export default SlideUp
