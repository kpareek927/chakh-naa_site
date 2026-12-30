import { CansFilm } from '@/cans/CansFilm'
import { Shell, about } from '@/chrome/Shell'
import { theCans } from '@/content/pages'
import { GetIt } from '@/home/GetIt'

export const metadata = about('cans', `${theCans.lineUp} ${theCans.body}`)

export default function CansPage() {
  return (
    <Shell page="cans">
      <CansFilm />
      <GetIt />
    </Shell>
  )
}
