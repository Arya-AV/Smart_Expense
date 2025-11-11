// Animation variants for Framer Motion
export const variants = {
  // Fade animations
  fadeIn: {
    hidden: { 
      opacity: 0 
    },
    visible: { 
      opacity: 1, 
      transition: { 
        duration: 0.5,
        ease: "easeOut"
      }
    },
    exit: { 
      opacity: 0, 
      transition: { 
        duration: 0.3 
      }
    }
  },

  // Slide animations
  slideUp: {
    hidden: { 
      y: 20, 
      opacity: 0 
    },
    visible: { 
      y: 0, 
      opacity: 1, 
      transition: { 
        duration: 0.4, 
        ease: "easeOut" 
      }
    },
    exit: { 
      y: -20, 
      opacity: 0, 
      transition: { 
        duration: 0.3, 
        ease: "easeIn" 
      }
    }
  },

  slideDown: {
    hidden: { 
      y: -20, 
      opacity: 0 
    },
    visible: { 
      y: 0, 
      opacity: 1, 
      transition: { 
        duration: 0.4, 
        ease: "easeOut" 
      }
    },
    exit: { 
      y: 20, 
      opacity: 0, 
      transition: { 
        duration: 0.3, 
        ease: "easeIn" 
      }
    }
  },

  slideLeft: {
    hidden: { 
      x: -20, 
      opacity: 0 
    },
    visible: { 
      x: 0, 
      opacity: 1, 
      transition: { 
        duration: 0.4, 
        ease: "easeOut" 
      }
    },
    exit: { 
      x: 20, 
      opacity: 0, 
      transition: { 
        duration: 0.3 
      }
    }
  },

  slideRight: {
    hidden: { 
      x: 20, 
      opacity: 0 
    },
    visible: { 
      x: 0, 
      opacity: 1, 
      transition: { 
        duration: 0.4, 
        ease: "easeOut" 
      }
    },
    exit: { 
      x: -20, 
      opacity: 0, 
      transition: { 
        duration: 0.3 
      }
    }
  },

  // Scale animations
  scaleIn: {
    hidden: { 
      scale: 0.95, 
      opacity: 0 
    },
    visible: { 
      scale: 1, 
      opacity: 1, 
      transition: { 
        duration: 0.3,
        ease: "easeOut"
      }
    },
    exit: { 
      scale: 0.95, 
      opacity: 0, 
      transition: { 
        duration: 0.2 
      }
    }
  },

  bounceIn: {
    hidden: { 
      scale: 0.3, 
      opacity: 0 
    },
    visible: {
      scale: 1,
      opacity: 1,
      transition: { 
        type: "spring", 
        stiffness: 500, 
        damping: 30, 
        duration: 0.6 
      }
    },
    exit: { 
      scale: 0.3, 
      opacity: 0, 
      transition: { 
        duration: 0.4 
      }
    }
  },

  // Stagger animations
  staggerContainer: {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.1
      }
    }
  },

  staggerItem: {
    hidden: { 
      y: 20, 
      opacity: 0 
    },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 100,
        damping: 12
      }
    }
  },

  // Modal animations
  modal: {
    hidden: {
      opacity: 0,
      scale: 0.95,
      y: 20
    },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: {
        type: "spring",
        stiffness: 300,
        damping: 30
      }
    },
    exit: {
      opacity: 0,
      scale: 0.95,
      y: 20,
      transition: {
        duration: 0.2
      }
    }
  },

  modalBackdrop: {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
    exit: { opacity: 0 }
  },

  // Page transitions
  pageTransition: {
    initial: {
      opacity: 0,
      y: 20
    },
    animate: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring",
        stiffness: 260,
        damping: 20,
        duration: 0.3
      }
    },
    exit: {
      opacity: 0,
      y: -20,
      transition: {
        duration: 0.2
      }
    }
  },

  // Card hover effects
  cardHover: {
    rest: {
      scale: 1,
      y: 0,
      boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)"
    },
    hover: {
      scale: 1.02,
      y: -4,
      boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
      transition: {
        type: "spring",
        stiffness: 400,
        damping: 30
      }
    }
  },

  // Button animations
  buttonTap: {
    whileHover: { scale: 1.02 },
    whileTap: { scale: 0.98 },
    transition: { 
      type: "spring", 
      stiffness: 400, 
      damping: 17 
    }
  },

  // Loading animations
  spin: {
    animate: {
      rotate: 360
    },
    transition: {
      duration: 1,
      repeat: Infinity,
      ease: "linear"
    }
  },

  pulse: {
    animate: {
      scale: [1, 1.05, 1],
      opacity: [1, 0.8, 1]
    },
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: "easeInOut"
    }
  }
}

export default variants
