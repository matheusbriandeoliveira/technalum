import { Children, cloneElement, isValidElement, useLayoutEffect, useRef, useState } from 'react'

const revealElements = ['div', 'h1', 'h2', 'h3', 'li', 'p', 'span']

// Keep whitespace and explicit line breaks intact while numbering in reading order.
function revealWords(children) {
  let wordIndex = 0
  const split = (nodes) => Children.map(nodes, (child) => {
    if (typeof child === 'string' || typeof child === 'number') {
      return String(child).split(/(\s+)/).map((part, index) =>
        /\S/.test(part) ? (
          <span
            className="blur-reveal-word"
            style={{ '--word-index': wordIndex++ }}
            key={index}
          >
            {part}
          </span>
        ) : part,
      )
    }
    return isValidElement(child) && child.props.children
      ? cloneElement(child, {}, split(child.props.children))
      : child
  })
  return split(children)
}

export default function ScrollReveal({
  as = 'div',
  children,
  delay = 0.1,
  amount = 0.18,
  nearCenter = true,
  words = false,
  subtle = false,
  triggerSelector,
  className = '',
  style,
  ...props
}) {
  const elementRef = useRef(null)
  const [isVisible, setIsVisible] = useState(
    () =>
      typeof window !== 'undefined' && !('IntersectionObserver' in window),
  )
  const Element = revealElements.includes(as) ? as : 'div'

  useLayoutEffect(() => {
    const element = elementRef.current
    if (!element) {
      return undefined
    }

    if (!('IntersectionObserver' in window)) {
      return undefined
    }

    const mediaQuery = window.matchMedia('(max-width: 700px)')
    const isFooter = Boolean(element.closest('footer'))
    const trigger = triggerSelector ? element.closest(triggerSelector) || element : element
    let footerRevealed = false
    let observer
    const observe = () => {
      observer?.disconnect()
      if (footerRevealed) return
      const revealOnEntry = mediaQuery.matches || isFooter || !nearCenter
      // Trigger before the text crosses the screen edge so its exit is visible.
      const inset = Math.min(120, Math.round(window.innerHeight * 0.16))
      const threshold = isFooter ? 0 : Math.max(0.08, Math.min(0.18, amount))
      observer = new IntersectionObserver(
      ([entry]) => {
        const visible = entry.isIntersecting && entry.intersectionRatio >= threshold
        if (isFooter) {
          if (entry.isIntersecting) {
            footerRevealed = true
            setIsVisible(true)
            observer.disconnect()
          }
        } else {
          setIsVisible(visible)
        }
      },
      {
        threshold,
        rootMargin: isFooter
          ? '0px'
          : `-${revealOnEntry ? Math.min(inset, 72) : inset}px 0px`,
      },
    )

      observer.observe(trigger)
    }
    observe()
    mediaQuery.addEventListener('change', observe)
    window.addEventListener('resize', observe)

    return () => {
      observer.disconnect()
      mediaQuery.removeEventListener('change', observe)
      window.removeEventListener('resize', observe)
    }
  }, [amount, nearCenter, triggerSelector])

  const revealClass = [
    className,
    'scroll-reveal',
    words ? 'blur-reveal' : '',
    words && subtle ? 'blur-reveal-subtle' : '',
    !isVisible ? 'scroll-reveal-pending' : '',
    isVisible ? 'scroll-reveal-visible' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <Element
      {...props}
      ref={elementRef}
      className={revealClass}
      style={{
        ...style,
        '--scroll-reveal-delay': `${delay}s`,
      }}
    >
      {words ? revealWords(children) : children}
    </Element>
  )
}
