import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Button, buttonVariants } from '@/components/ui/button'
import { useCaptures } from '@/features/captures/hooks/use-captures'
import { focusQuickCapture } from '@/features/captures/lib/focus-quick-capture'
import { useDueCards } from '@/features/review/hooks/use-reviews'
import { cn } from '@/lib/utils'

const className =
  'relative mt-3.5 h-8 @xl:mt-5 @xl:h-9 @xl:px-4 @xl:text-sm bg-card dark:bg-hero-foreground dark:text-background dark:hover:bg-hero-foreground/90 px-3.5 text-xs after:absolute after:-inset-1.5 text-foreground hover:bg-accent focus-visible:border-transparent focus-visible:ring-2 focus-visible:ring-hero-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-hero'

/** The next useful thing: review, or empty the Inbox, or save something new */
export function HeroAction() {
  const { t } = useTranslation()
  const { data: dueCards, isPending: isDuePending } = useDueCards()
  const { data: captures, isPending: isInboxPending } = useCaptures()
  const isPending = isDuePending || isInboxPending

  if (dueCards?.length) {
    return (
      <Link to="/review" className={cn(buttonVariants(), className)}>
        {t('home.hero.review', { count: dueCards.length })}
      </Link>
    )
  }
  if (!isPending && captures?.length) {
    return (
      <Link to="/inbox" className={cn(buttonVariants(), className)}>
        {t('home.hero.sort', { count: captures.length })}
      </Link>
    )
  }
  return (
    <Button
      onClick={focusQuickCapture}
      // Keeps its place until we know which button it is
      className={cn(className, isPending && 'invisible')}
    >
      {t('home.hero.add')}
    </Button>
  )
}
