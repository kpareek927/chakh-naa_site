import type { CSSProperties, ReactNode } from 'react'
import type { Both } from '@/content/site'
import { SCENES, sceneStart, type SceneId } from './travel'

type Props = {
  id: SceneId
  /** The scene's own stylesheet class: ground, phone shape, and every placement. */
  className: string
  /** The id of the heading that names this scene. */
  labelledBy: string
  /** The banner's words, read out to people who cannot see the picture. */
  banner?: Both
  /** One sentence saying what the picture shows. */
  description: string
  /** The picture: pieces and the banner. Clipped to the scene, and under the paper grain. */
  canvas: ReactNode
  /** Things pinned on the picture: tags, their strings, stamps. */
  pins?: ReactNode
  /** Things allowed to cross a seam. */
  over?: ReactNode
  /** The slip, the pointer or the ticket. Beside the picture on a wide screen, under it on a phone. */
  below?: ReactNode
}

/**
 * What every scene shares: its place on the painting, its ground, and how it describes itself. It holds no
 * layout. A scene's composition is its own.
 */
export function Scene({ id, className, labelledBy, banner, description, canvas, pins, over, below }: Props) {
  const width = SCENES.find((scene) => scene.id === id)!.width
  const style = { '--w': width, '--start': sceneStart(id) } as CSSProperties
  return (
    <section id={id} data-scene={id} className={`scene ${className}`} aria-labelledby={labelledBy} style={style}>
      <div className="canvas" aria-hidden="true">
        {canvas}
      </div>
      <p className="sr-only">
        {banner ? (
          <>
            <span lang="hi">{banner.hi}</span>, {banner.en}.{' '}
          </>
        ) : null}
        {description}
      </p>
      {pins ? <div className="pins">{pins}</div> : null}
      {over ? (
        <div className="over" aria-hidden="true">
          {over}
        </div>
      ) : null}
      {below ? <div className="below">{below}</div> : null}
    </section>
  )
}
