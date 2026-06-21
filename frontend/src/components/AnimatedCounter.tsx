import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

interface AnimatedCounterProps {
  end: number | string
  duration?: number
  suffix?: string
}

export default function AnimatedCounter({ end, duration = 2.5, suffix = '' }: AnimatedCounterProps) {
  const [displayValue, setDisplayValue] = useState('')
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          startCount()
          observer.disconnect()
        }
      },
      { threshold: 0.5 }
    )

    if (ref.current) {
      observer.observe(ref.current)
    }

    return () => observer.disconnect()
  }, [end])

  const startCount = () => {
    const endStr = typeof end === 'string' ? end.replace(/[^0-9]/g, '') : end.toString()
    const endNum = parseInt(endStr)

    let start = 0
    const increment = endNum / (duration * 60)

    const timer = setInterval(() => {
      start += increment
      if (start >= endNum) {
        setDisplayValue(end + suffix)
        clearInterval(timer)
      } else {
        const current = Math.floor(start).toLocaleString()
        setDisplayValue(current + suffix)
      }
    }, 1000 / 60)
  }

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
    >
      {displayValue}
    </motion.div>
  )
}
