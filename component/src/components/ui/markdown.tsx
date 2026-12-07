import * as React from 'react'
import marked from 'marked'

import { cn } from '../../lib/utils'

/**
 * Shared across every `Markdown` instance so rendering stays consistent
 * between prose blocks and table cells.
 *
 * `sanitize` is off because marked deprecated its built-in sanitiser — the
 * project standard is for consumers to sanitise upstream, at the point the
 * content enters the system, rather than at render time.
 */
const markedOptions: marked.MarkedOptions = {
  gfm: true,
  tables: true,
  breaks: true,
  smartLists: true,
  sanitize: false,
}

/** Unwraps the single surrounding `<p>` marked emits for a one-line document. */
const SINGLE_PARAGRAPH = /^<p>([\s\S]*)<\/p>\n?$/

export function renderMarkdown(source: string, inline = false): string {
  const html = marked(source, markedOptions)
  if (!inline) return html
  const match = SINGLE_PARAGRAPH.exec(html.trim())
  return match?.[1] ?? html
}

export interface MarkdownProps
  extends Omit<
    React.HTMLAttributes<HTMLElement>,
    'children' | 'dangerouslySetInnerHTML'
  > {
  /** Markdown source. */
  children: string
  /**
   * Render without the wrapping block element and strip the outer paragraph,
   * so the output sits inline inside a table cell or a sentence.
   */
  inline?: boolean
}

/**
 * Renders a markdown string as formatted HTML.
 *
 * Used for free-text fields that support light formatting — descriptions,
 * notes, and `markdown` table columns. Prefer plain React children when the
 * content is not actually markdown.
 */
export function Markdown({ children, inline = false, className, ...props }: MarkdownProps) {
  const html = React.useMemo(
    () => renderMarkdown(children, inline),
    [children, inline],
  )

  const Comp = inline ? 'span' : 'div'

  return (
    <Comp
      className={cn(
        !inline &&
          'text-sm leading-relaxed [&_a]:underline [&_a]:underline-offset-4 [&_code]:rounded [&_code]:bg-muted [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-xs [&_p]:mb-2 [&_p:last-child]:mb-0',
        inline && '[&_a]:underline [&_a]:underline-offset-4',
        className,
      )}
      dangerouslySetInnerHTML={{ __html: html }}
      {...props}
    />
  )
}
