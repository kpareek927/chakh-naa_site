import { Banner } from '@/carriers/Banner'
import { Slip } from '@/carriers/Slip'
import { Tag } from '@/carriers/Tag'
import { scenes } from '@/content/scenes'
import { Piece, Stars } from '@/pictures/Piece'
import { Scene } from '../../Scene'
import styles from './road.module.css'

/**
 * Scene 3, the road. The longest scene is one face. The moustache is the road, so the widest thing in the
 * brand gets the longest scene and you travel its whole length. In Bikaner the figure was tiny in an empty
 * world. Here the figure is the world.
 */
export function Road() {
  const words = scenes.road
  return (
    <Scene
      id="road"
      className={styles.scene!}
      labelledBy="road-title"
      banner={words.banner}
      description={words.description}
      canvas={
        <>
          <Stars wide={[[90, 420, 10], [2520, 520, 10], [1720, 260, 9], [520, 330, 8]]} down={[[60, 420, 9], [940, 400, 9]]} />
          <Piece name="kite-yellow" className={styles.kiteYellow} depth="sky" puppet="sway" />
          <Piece name="kite-green" className={styles.kiteGreen} depth="sky" puppet="sway" />
          <Piece name="cloud-small" className={styles.cloud} depth="sky" />
          <Piece name="moustache-man" className={styles.face} />
          <Banner id="road" text={words.banner.hi} className={styles.banner} />
          {/* the cans ride the moustache; each is about the size of his eye */}
          <Piece name="can-classic-100g" className={`${styles.rider} ${styles.r1}`} puppet="hop" />
          <Piece name="can-peri-peri-200g" className={`${styles.rider} ${styles.r2}`} puppet="hop" />
          <Piece name="can-pudina-100g" className={`${styles.rider} ${styles.r3}`} puppet="hop" />
          <Piece name="can-classic-200g" className={`${styles.rider} ${styles.r4}`} puppet="hop" />
          <Piece name="can-peri-peri-100g" className={`${styles.rider} ${styles.r5}`} puppet="hop" />
          <Piece name="can-pudina-200g" className={`${styles.rider} ${styles.r6}`} puppet="hop" />
        </>
      }
      pins={
        <Tag name className={styles.koustubh}>
          {words.tag}
        </Tag>
      }
      below={
        <Slip id="road-title" title={words.slip.title} hindi={words.slip.hi} className={styles.slip}>
          {words.slip.body}
        </Slip>
      }
    />
  )
}
