import { Ticket } from '@/carriers/Ticket'
import { TICKET_ID } from '@/content/site'
import { scenes } from '@/content/scenes'
import { Piece, Stars } from '@/pictures/Piece'
import { Scene } from '../../Scene'
import styles from './table.module.css'

/**
 * Scene 5, the table. There is no banner. The journey ends at your own table, at night, and with nothing to
 * compete, the ticket is the loudest thing on the screen. The last strands of the rain cross the seam and land
 * on the thali: the one thing on the painting that crosses a seam.
 */
export function Table() {
  const words = scenes.table
  return (
    <Scene
      id="table"
      className={styles.scene!}
      labelledBy="table-title"
      description={words.description}
      canvas={
        <>
          <Stars
            wide={[[120, 120, 11], [420, 70, 8], [880, 150, 10], [1240, 90, 9], [1660, 180, 11], [1500, 620, 9], [1720, 820, 8], [90, 560, 9], [1100, 420, 8], [1380, 330, 7]]}
            down={[[110, 150, 10], [420, 70, 8], [860, 110, 9], [70, 620, 9], [300, 900, 8]]}
          />
          <Piece name="thali" className={styles.thali} />
        </>
      }
      over={<Piece name="falling" className={styles.falling} puppet="fall" />}
      below={<Ticket id={TICKET_ID} titleId="table-title" className={styles.ticket} />}
    />
  )
}
