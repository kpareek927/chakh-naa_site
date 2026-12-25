import { Tag } from '@/carriers/Tag'
import { founders } from '@/content/founders'
import { Pic } from '@/pictures/Piece'
import styles from './founders.module.css'

/**
 * Under the painting the page turns downward onto kagaz. The three founders are the three characters from the
 * labels, at three sizes. Deliberately not a row of three equal cards.
 */
export function Founders() {
  const [koustubh, sameer, deepanshu] = founders.people
  return (
    <section className={styles.founders} aria-labelledby="founders-title">
      <div className={styles.inner}>
        <div className={styles.words}>
          <h2 id="founders-title" className={styles.title}>
            <span lang="hi">{founders.title.hi}</span> <span className={styles.gloss}>{founders.title.en}</span>
          </h2>
          <p className={styles.line}>{founders.line}</p>
        </div>
        <div className={`${styles.person} ${styles.sameer}`}>
          <Pic name={sameer.piece} sizes="(min-width: 900px) 40vw, 110vw" alt="A tiger in a pink turban, the character on the Pudina can" />
          <Tag name className={styles.tag}>
            {sameer.name}
          </Tag>
        </div>
        <div className={`${styles.person} ${styles.deepanshu}`}>
          <Pic name={deepanshu.piece} sizes="(min-width: 900px) 13vw, 36vw" alt="A man holding an upturned umbrella full of bhujia, the character on the Classic can" />
          <Tag name className={styles.tag}>
            {deepanshu.name}
          </Tag>
        </div>
        <div className={`${styles.person} ${styles.koustubh}`}>
          <Pic name={koustubh.piece} sizes="(min-width: 900px) 66vw, 160vw" alt="A man in a striped turban with a moustache made of bhujia, the character on the Peri Peri can" />
          <Tag name className={styles.tag}>
            {koustubh.name}
          </Tag>
        </div>
      </div>
    </section>
  )
}
