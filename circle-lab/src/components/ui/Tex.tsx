import katex from 'katex'
import { memo, useMemo } from 'react'

interface TexProps {
  math: string
  block?: boolean
  className?: string
}

/** Renders LaTeX with KaTeX. Invalid input is shown in red instead of crashing the page. */
export const Tex = memo(function Tex({ math, block = false, className = '' }: TexProps) {
  const html = useMemo(
    () => katex.renderToString(math, { displayMode: block, throwOnError: false, strict: 'ignore', output: 'html' }),
    [math, block],
  )
  return block ? (
    <div className={`tex-block ${className}`} dangerouslySetInnerHTML={{ __html: html }} />
  ) : (
    <span className={className} dangerouslySetInnerHTML={{ __html: html }} />
  )
})
