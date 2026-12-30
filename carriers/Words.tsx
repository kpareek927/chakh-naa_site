import type { Both } from '@/content/site'

/** Hindi printed, English beside it: the two halves of a button, a row of the menu or a flavour's name. */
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
