import { Banner } from '@/carriers/Banner'
import { Pointer } from '@/carriers/Pointer'
import { Slip } from '@/carriers/Slip'
import { Tag, Thread } from '@/carriers/Tag'
import { scenes } from '@/content/scenes'
import { Piece, Stars } from '@/pictures/Piece'
import { Scene } from '../../Scene'
import styles from './pour.module.css'

/**
 * Scene 1, the pour. The weight is on the left and the right third is quiet: one banner, one figure, one slip,
 * read left to right, because this is the first screen and it has one job.
 */
export function Pour() {
  const words = scenes.pour
  return (
    <Scene
      id="pour"
      className={styles.scene!}
      labelledBy="pour-title"
      banner={words.banner}
      description={words.description}
      canvas={
        <>
          <Stars
            wide={[[52, 372, 10], [356, 430, 9], [962, 566, 10], [40, 214, 9], [1060, 96, 10], [1558, 372, 9], [1312, 330, 8]]}
            down={[[52, 372, 10], [356, 430, 9], [962, 566, 10], [40, 214, 9]]}
          />
          <Piece name="cloud-big" className={styles.cloudBig} depth="sky" />
          <Piece name="cloud-small" className={styles.cloudNear} depth="sky" />
          <Piece name="crane" className={styles.craneNear} depth="sky" puppet="sway" />
          <Piece name="cloud-small" className={styles.cloudFar} depth="sky" />
          <Piece name="crane" className={styles.craneFar} depth="sky" puppet="sway" />
          <Piece name="tiger" className={styles.tiger} priority />
          <Piece name="flowers-three" className={styles.flowers} depth="fore" puppet="sway" />
          <Piece name="flowers-two" className={styles.flowersFar} depth="fore" puppet="sway" />
          <Banner id="pour" text={words.banner.hi} className={styles.banner} />
        </>
      }
      pins={
        <>
          <Thread className={styles.thread} />
          <Tag name className={styles.sameer}>
            {words.tag}
          </Tag>
        </>
      }
      below={
        <div className={`stack ${styles.aside}`}>
          <Slip as="h1" id="pour-title" title={words.slip.title} hindi={words.slip.hi} className={styles.slip}>
            {words.slip.body}
          </Slip>
          <Pointer href="#bikaner" />
        </div>
      }
    />
  )
}
