
function PlaceholderPage({ title, description }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
      <p className="text-sm font-medium text-blue-600">Workspace</p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
        {title}
      </h1>
      <p className="mt-2 text-sm text-slate-500">{description}</p>

      <div className="mt-8 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
        <p className="font-medium text-slate-700">
          {title} page is under development
        </p>
        <p className="mt-2 text-sm text-slate-500">
          We'll build this section in the upcoming development steps.
        </p>
      </div>
    </div>
  );
}

export default PlaceholderPage;
