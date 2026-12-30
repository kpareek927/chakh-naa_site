import { Shell, about } from '@/chrome/Shell'
import { shops } from '@/content/pages'
import { GetIt } from '@/home/GetIt'
import { ShopsFilm } from '@/shops/ShopsFilm'

export const metadata = about('shops', shops.body[0])

export default function ShopsPage() {
  return (
    <Shell page="shops">
      <ShopsFilm />
      <GetIt />
    </Shell>
  )
}
