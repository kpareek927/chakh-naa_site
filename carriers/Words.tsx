import type { Both, Rich } from '@/content/site'

/**
 * The words on a banner, for someone who cannot see it: the Hindi, then its English. A banner's own letters are
 * hidden from a screen reader, so this goes inside the heading that stands beside the banner.
 */
export function Said({ words }: { words: Both }) {
  return (
    <span className="sr-only">
      <span lang="hi">{words.hi}</span>: {words.en}.{' '}
    </span>
  )
}

/** Hindi printed, English written beside it: the two halves of a label, a button or a row of the menu. */
export function Pair({ hi, en }: Both) {
  return (
    <>
      <span className="h" lang="hi">
        {hi}
      </span>{' '}
      <span className="e">{en}</span>
    </>
  )
}

/** A sentence that carries Hindi inside it. */
export function RichText({ parts }: { parts: Rich }) {
  return (
    <>
      {parts.map((part, i) =>
        typeof part === 'string' ? (
          part
        ) : (
          <span key={i} lang="hi">
            {part.hi}
          </span>
        ),
      )}
    </>
  )
}
