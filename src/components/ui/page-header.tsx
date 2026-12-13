export function PageHeader({ title, description }: { title: string; description?: string }) {
  return (
    <div className="mb-6">
      <h1 className="text-2xl font-bold text-stone-900">{title}</h1>
      {description ? <p className="mt-1 text-stone-600">{description}</p> : null}
    </div>
  );
}
