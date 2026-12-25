import { Banner } from '@/carriers/Banner'
import { Slip } from '@/carriers/Slip'
import { Stamp } from '@/carriers/Stamp'
import { scenes } from '@/content/scenes'
import { Piece } from '@/pictures/Piece'
import { Scene } from '../../Scene'
import styles from './bikaner.module.css'

/**
 * Scene 2, Bikaner. After the loudest scene, the emptiest. The top two fifths are sky from seam to seam, and
 * everything with words sits low on the left. A desert is shown by what is left out.
 */
export function Bikaner() {
  const words = scenes.bikaner
  return (
    <Scene
      id="bikaner"
      className={styles.scene!}
      labelledBy="bikaner-title"
      banner={words.banner}
      description={words.description}
      canvas={
        <>
          <Piece name="sun" className={styles.sun} />
          <Piece name="cloud-small" className={styles.cloud} depth="sky" />
          <Piece name="dune-ridge" className={styles.ridge} />
          <Piece name="camel" className={styles.camel} puppet="bob" />
          <Piece name="dune-front" className={styles.front} />
          <Piece name="kadhai" className={styles.kadhai} />
          <Piece name="buti" className={styles.butiA} depth="fore" puppet="sway" />
          <Piece name="buti" className={styles.butiB} depth="fore" puppet="sway" />
          <Banner id="bikaner" text={words.banner.hi} className={styles.banner} />
        </>
      }
      pins={<Stamp top={words.stamp.top} mid={words.stamp.mid} ink="syahi" className={styles.stamp} />}
      below={
        <Slip id="bikaner-title" title={words.slip.title} className={styles.slip}>
          {words.slip.body}
        </Slip>
      }
    />
  )
}
