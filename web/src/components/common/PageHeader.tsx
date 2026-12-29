type Props = {
  title: string
  description: string
}

export function PageHeader({ title, description }: Props) {
  return (
    <header>
      <h1 className="font-heading text-title font-bold tracking-tight">
        {title}
      </h1>
      <p className="mt-1 text-base text-muted-foreground">{description}</p>
    </header>
  )
}
