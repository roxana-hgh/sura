import { useKnowledge } from '@/features/knowledge/hooks/use-knowledge'
import { GrowthChart } from '../components/GrowthChart'
import { HomeHero } from '../components/HomeHero'
import { KnowledgeError } from '../components/KnowledgeError'
import { LatestCaptures } from '../components/LatestCaptures'
import { LibraryOverview } from '../components/LibraryOverview'
import { ProfileCard } from '../components/ProfileCard'
import { RecentItems } from '../components/RecentItems'
import { RecentNotes } from '../components/RecentNotes'
import { WordToRevisit } from '../components/WordToRevisit'

const wide = 'col-span-12 @4xl:col-span-8'
const narrow = 'col-span-12 @4xl:col-span-4'

// 12 columns. Breakpoints follow the content width (container query), because
// the sidebar can be open or collapsed.
export function HomePage() {
  const { items, categories, isError, retry } = useKnowledge()

  function knowledgePanels() {
    // One message for all of them, because they show the same data
    if (isError && !(items && categories)) {
      return <KnowledgeError onRetry={retry} className="col-span-12" />
    }
    // A new user has nothing to count yet, only the hint how to start
    if (items?.length === 0) return <RecentItems className="col-span-12" />
    return (
      <>
        <GrowthChart className={wide} />
        <WordToRevisit className={narrow} />
        <RecentItems className={wide} />
        <LibraryOverview className={narrow} />
      </>
    )
  }

  return (
    <div className="@container">
      <div className="grid grid-cols-12 gap-3.5">
        <HomeHero className={wide} />
        <ProfileCard className={narrow} />
        {knowledgePanels()}
        <LatestCaptures className={wide} />
        <RecentNotes className={narrow} />
      </div>
    </div>
  )
}
