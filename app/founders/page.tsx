import { Shell, about } from '@/chrome/Shell'
import { founders } from '@/content/pages'
import { FoundersFilm } from '@/founders/FoundersFilm'
import { GetIt } from '@/home/GetIt'

export const metadata = about('founders', founders.lead)

export default function FoundersPage() {
  return (
    <Shell page="founders">
      <FoundersFilm />
      <GetIt />
    </Shell>
  )
}
