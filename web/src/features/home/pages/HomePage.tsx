import { useTopics } from '@/features/grammar/hooks/use-grammar'
import { useKnowledge } from '@/features/knowledge/hooks/use-knowledge'
import { GrowthHeatmap } from '../components/GrowthHeatmap'
import { HomeHero } from '../components/HomeHero'
import { KnowledgeError } from '../components/KnowledgeError'
import { LibraryOverview } from '../components/LibraryOverview'
import { RecentGrammar } from '../components/RecentGrammar'
import { RecentItems } from '../components/RecentItems'
import { RecentNotes } from '../components/RecentNotes'
import { StatTiles } from '../components/StatTiles'
import { WordToRevisit } from '../components/WordToRevisit'

const wide = 'col-span-12 @4xl:col-span-8'
const narrow = 'col-span-12 @4xl:col-span-4'
// Side by side when the content is neither small nor wide
const half = 'col-span-12 @lg:col-span-6 @4xl:col-span-4'
const quarter = 'col-span-6 @3xl:col-span-3'

// 12 columns. No two rows after each other have the same shape: big and small,
// four numbers, small and big, three equal panels.
// Breakpoints follow the content width (container query), because the sidebar
// can be open or collapsed. Dense: the library moves up next to the heat map.
export function HomePage() {
  const { items, categories, isError, retry } = useKnowledge()
  const { data: topics } = useTopics()
  const hasFailed = isError && !(items && categories)
  // A new user has nothing to count yet
  const hasCharts = !hasFailed && (items?.length !== 0 || topics?.length !== 0)
  const list = hasFailed ? 'col-span-12 @2xl:col-span-6' : narrow

  return (
    <div className="@container">
      <div className="grid grid-cols-12 gap-3.5 @lg:grid-flow-row-dense">
        <HomeHero className={wide} />
        {/* One message for all panels that show knowledge */}
        {hasFailed ? (
          <KnowledgeError onRetry={retry} className={narrow} />
        ) : (
          <WordToRevisit className={narrow} />
        )}
        <StatTiles className={quarter} />
        {hasCharts && <GrowthHeatmap className={half} />}
        {!hasFailed && <RecentItems className={hasCharts ? wide : narrow} />}
        {hasCharts && <LibraryOverview className={half} />}
        <RecentGrammar className={list} />
        <RecentNotes className={list} />
      </div>
    </div>
  )
}
