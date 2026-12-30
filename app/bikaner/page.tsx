import { BikanerFilm } from '@/bikaner/BikanerFilm'
import { Shell, about } from '@/chrome/Shell'
import { bikaner } from '@/content/pages'
import { GetIt } from '@/home/GetIt'

export const metadata = about('bikaner', bikaner.body[0])

export default function BikanerPage() {
  return (
    <Shell page="bikaner">
      <BikanerFilm />
      <GetIt />
    </Shell>
  )
}
