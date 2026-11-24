export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24 bg-slate-50 dark:bg-slate-950">
      <div className="max-w-xl text-center space-y-6">
        <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Rural Delivery Intelligence Platform
        </h1>
        <p className="text-lg text-slate-600 dark:text-slate-400">
          Foundation infrastructure initialized successfully. Optimizing last-mile parcel delivery, address management, and agent assistance for rural and semi-urban India.
        </p>
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 text-sm text-slate-500">
          Status: Monorepo skeleton ready. No product features or dashboards built yet.
        </div>
      </div>
    </main>
  );
}
