export function PageHeading({ title, description, children }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div className="min-w-0 max-w-2xl">
        <h1 className="text-3xl md:text-4xl">{title}</h1>
        {description ? (
          <p className="mt-2 text-base text-ink-muted md:text-md">{description}</p>
        ) : null}
      </div>
      {children ? <div className="flex flex-wrap items-center gap-2">{children}</div> : null}
    </header>
  );
}
