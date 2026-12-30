import { GrowthChart } from '../components/GrowthChart'
import { HomeHero } from '../components/HomeHero'
import { LatestCaptures } from '../components/LatestCaptures'
import { LibraryOverview } from '../components/LibraryOverview'
import { ProfileCard } from '../components/ProfileCard'
import { RecentItems } from '../components/RecentItems'
import { WordToRevisit } from '../components/WordToRevisit'

// 12 columns. Breakpoints follow the content width (container query), because
// the sidebar can be open or collapsed.
export function HomePage() {
  return (
    <div className="@container">
      <div className="grid grid-cols-12 gap-3.5">
        <HomeHero className="col-span-12 @4xl:col-span-8" />
        <ProfileCard className="col-span-12 @4xl:col-span-4" />
        <GrowthChart className="col-span-12 @4xl:col-span-8" />
        <WordToRevisit className="col-span-12 @4xl:col-span-4" />
        <RecentItems className="col-span-12 @4xl:col-span-8" />
        <LibraryOverview className="col-span-12 @4xl:col-span-4" />
        <LatestCaptures className="col-span-12" />
      </div>
    </div>
  )
}
