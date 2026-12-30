import { useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import {
  Controller,
  useWatch,
  type Control,
  type UseFormRegister,
} from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { FormField } from '@/components/common/FormField'
import { OptionalSelect } from '@/components/common/OptionalSelect'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import { Input } from '@/components/ui/input'
import { cefrLevels } from '@/lib/profile-options'
import { cn } from '@/lib/utils'
import {
  canHavePartOfSpeech,
  knowledgeTypes,
  partsOfSpeech,
} from '../lib/knowledge'
import type { ItemValues } from '../schemas/item.schema'

type Props = {
  control: Control<ItemValues>
  register: UseFormRegister<ItemValues>
  defaultOpen: boolean
  pronunciationError?: string
}

/** The less important fields of the item form, closed until they are needed */
export function ItemMoreOptions({
  control,
  register,
  defaultOpen,
  pronunciationError,
}: Props) {
  const { t } = useTranslation()
  const [open, setOpen] = useState(defaultOpen)
  const content = useRef<HTMLDivElement>(null)
  const hasPartOfSpeech = canHavePartOfSpeech(
    useWatch({ control, name: 'type' }),
  )

  function changeOpen(next: boolean) {
    setOpen(next)
    // The fields open below the visible part of the panel, so scroll to them
    if (next) {
      requestAnimationFrame(() =>
        content.current?.scrollIntoView({ block: 'nearest' }),
      )
    }
  }

  return (
    <Collapsible
      // An error must never stay hidden
      open={open || pronunciationError !== undefined}
      onOpenChange={changeOpen}
    >
      <CollapsibleTrigger className="group flex h-9 cursor-pointer items-center gap-2 rounded-full px-3.5 text-xs font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring md:h-8 md:px-4">
        <ChevronDown
          aria-hidden="true"
          className="size-4 transition-transform group-data-panel-open:rotate-180 motion-reduce:transition-none"
        />
        {t('knowledge.item.more')}
      </CollapsibleTrigger>
      <CollapsibleContent ref={content} className="scroll-mb-4">
        <div className="grid items-start gap-4 pt-2 @sm/field-group:grid-cols-2 @sm/field-group:gap-x-3">
          <FormField label={t('knowledge.item.type')}>
            {(props) => (
              <Controller
                control={control}
                name="type"
                render={({ field }) => (
                  <OptionalSelect
                    className="md:h-9"
                    {...props}
                    value={field.value}
                    onChange={field.onChange}
                    options={knowledgeTypes.map((value) => ({
                      value,
                      label: t(`knowledge.types.${value}`),
                    }))}
                  />
                )}
              />
            )}
          </FormField>
          <FormField label={t('knowledge.item.level')}>
            {(props) => (
              <Controller
                control={control}
                name="level"
                render={({ field }) => (
                  <OptionalSelect
                    className="md:h-9"
                    {...props}
                    value={field.value}
                    onChange={field.onChange}
                    options={cefrLevels.map((value) => ({
                      value,
                      label: `${value} ${t(`levels.${value}`)}`,
                    }))}
                  />
                )}
              />
            )}
          </FormField>
          {hasPartOfSpeech && (
            <FormField label={t('knowledge.item.partOfSpeech')}>
              {(props) => (
                <Controller
                  control={control}
                  name="partOfSpeech"
                  render={({ field }) => (
                    <OptionalSelect
                      className="md:h-9"
                      {...props}
                      value={field.value}
                      onChange={field.onChange}
                      options={partsOfSpeech.map((value) => ({
                        value,
                        label: t(`knowledge.partsOfSpeech.${value}`),
                      }))}
                    />
                  )}
                />
              )}
            </FormField>
          )}
          {/* Takes the whole row when there is no part of speech next to it */}
          <div className={cn(!hasPartOfSpeech && '@sm/field-group:col-span-2')}>
            <FormField
              label={t('knowledge.item.pronunciation')}
              error={pronunciationError}
            >
              {(props) => (
                <Input
                  dir="auto"
                  autoComplete="off"
                  placeholder={t('knowledge.item.pronunciationExample')}
                  className="md:h-9"
                  {...props}
                  {...register('pronunciation')}
                />
              )}
            </FormField>
          </div>
        </div>
      </CollapsibleContent>
    </Collapsible>
  )
}
