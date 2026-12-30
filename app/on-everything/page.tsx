import { Shell, about } from '@/chrome/Shell'
import { everything } from '@/content/pages'
import { EverythingFilm } from '@/everything/EverythingFilm'
import { GetIt } from '@/home/GetIt'

export const metadata = about('everything', `${everything.order.en} ${everything.dishes.map((dish) => dish.en).join(', ')}, ${everything.last.en}.`)

export default function EverythingPage() {
  return (
    <Shell page="everything">
      <EverythingFilm />
      <GetIt />
    </Shell>
  )
}
