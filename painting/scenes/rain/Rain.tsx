import { Banner } from '@/carriers/Banner'
import { Tag, Thread } from '@/carriers/Tag'
import { cans } from '@/content/cans'
import { scenes } from '@/content/scenes'
import { Piece } from '@/pictures/Piece'
import { Scene } from '../../Scene'
import { CanButton, CanSlip, CanTag, Stall } from './Stall'
import styles from './rain.module.css'

/**
 * Scene 4, the rain. The only scene built from top to bottom: cloud, falling bhujia, ground. This is the shop
 * window, so the three cans are the largest real things on the site. No slip shows at rest: the right third is
 * empty rain, and a tapped can pins its slip there.
 */
export function Rain() {
  const words = scenes.rain
  const [periPeri, pudina, classic] = cans
  return (
    <Stall>
      <Scene
        id="rain"
        className={styles.scene!}
        labelledBy="rain-title"
        banner={words.banner}
        description={words.description}
        canvas={
          <>
            <i className={styles.wall} />
            <Piece name="rain-city" className={styles.city} />
            <Piece name="rain" className={styles.rain} puppet="fall" />
            <Piece name="cloud-band" className={styles.cloudBand} />
            <Piece name="bolt" className={styles.boltA} />
            <Piece name="bolt" className={styles.boltB} />
            <i className={`${styles.post} ${styles.postA}`} />
            <i className={`${styles.post} ${styles.postB}`} />
            <Piece name="shelf" className={styles.shelf} />
            <Banner id="rain" text={words.banner.hi} className={styles.banner} />
          </>
        }
        pins={
          <>
            <CanButton can={periPeri} className={`${styles.can} ${styles.canA}`} />
            <CanButton can={pudina} className={`${styles.can} ${styles.canB}`} />
            <CanButton can={classic} className={`${styles.can} ${styles.canC}`} />
            <CanTag can={periPeri} className={`${styles.name} ${styles.nameA}`} />
            <CanTag can={pudina} className={`${styles.name} ${styles.nameB}`} />
            <CanTag can={classic} className={`${styles.name} ${styles.nameC}`} />
            <Thread className={styles.thread} />
            <Tag name className={styles.deepanshu}>
              {words.tag}
            </Tag>
          </>
        }
        below={
          <>
            <h2 id="rain-title" className="sr-only">
              {words.banner.en}
            </h2>
            <CanSlip className={styles.slip} rest={<Tag className={`only-down needs-script ${styles.hint}`}>{words.hint}</Tag>} />
          </>
        }
      />
    </Stall>
  )
}
