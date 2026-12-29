import { HomeHero } from '../components/HomeHero'
import { LatestCaptures } from '../components/LatestCaptures'
import { ProfileCard } from '../components/ProfileCard'

// 12 columns. Breakpoints follow the content width (container query), because
// the sidebar can be open or collapsed.
export function HomePage() {
  return (
    <div className="@container">
      <div className="grid grid-cols-12 gap-3.5">
        <HomeHero className="col-span-12 @4xl:col-span-8" />
        <ProfileCard className="col-span-12 @4xl:col-span-4" />
        <LatestCaptures className="col-span-12" />
      </div>
    </div>
  )
}
