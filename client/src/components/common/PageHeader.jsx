const PageHeader = ({ eyebrow, title, description, actions }) => (
  <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
    <div className="max-w-3xl">
      {eyebrow && (
        <p className="mb-1 text-xs font-medium uppercase tracking-wide text-[var(--sf-accent)]">
          {eyebrow}
        </p>
      )}
      <h1 className="text-2xl font-semibold tracking-tight text-[var(--sf-text)] sm:text-3xl">
        {title}
      </h1>
      {description && (
        <p className="mt-2 text-sm leading-relaxed text-[var(--sf-muted)]">{description}</p>
      )}
    </div>
    {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
  </div>
);

export default PageHeader;
