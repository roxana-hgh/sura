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
  const type = useWatch({ control, name: 'type' })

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
      className="border-t pt-2"
    >
      <CollapsibleTrigger className="group flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-2xl px-3.5 py-1.5 text-start outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring md:px-4">
        <span className="min-w-0 flex-1">
          <span className="block text-xs font-medium md:text-sm">
            {t('knowledge.item.more')}
          </span>
          <span className="block text-xs text-muted-foreground">
            {t('knowledge.item.moreHint')}
          </span>
        </span>
        <ChevronDown
          aria-hidden="true"
          className="size-4 shrink-0 text-muted-foreground transition-transform group-data-panel-open:rotate-180 motion-reduce:transition-none"
        />
      </CollapsibleTrigger>
      <CollapsibleContent ref={content}>
        <div className="grid items-start gap-4 pt-3 pb-1 @sm/field-group:grid-cols-2 @sm/field-group:gap-x-3">
          <FormField label={t('knowledge.item.type')}>
            {(props) => (
              <Controller
                control={control}
                name="type"
                render={({ field }) => (
                  <OptionalSelect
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
          <FormField
            label={t('knowledge.item.pronunciation')}
            error={pronunciationError}
          >
            {(props) => (
              <Input
                dir="auto"
                autoComplete="off"
                placeholder={t('knowledge.item.pronunciationExample')}
                className="md:h-11"
                {...props}
                {...register('pronunciation')}
              />
            )}
          </FormField>
          {/* Last, so the other fields stay in place when it goes away */}
          {canHavePartOfSpeech(type) && (
            <FormField label={t('knowledge.item.partOfSpeech')}>
              {(props) => (
                <Controller
                  control={control}
                  name="partOfSpeech"
                  render={({ field }) => (
                    <OptionalSelect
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
        </div>
      </CollapsibleContent>
    </Collapsible>
  )
}
