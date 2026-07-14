function PageShell({ title, subtitle = "This page is being prepared for the CareerPilot AI experience." }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0F172A] px-6 py-20 text-white">
      <div className="w-full max-w-xl rounded-[2rem] border border-white/10 bg-slate-900/70 p-10 text-center shadow-2xl shadow-cyan-950/30 backdrop-blur-xl">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-cyan-500 to-violet-600 text-2xl font-semibold text-white shadow-lg shadow-cyan-500/20">
          CP
        </div>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
        <p className="mt-4 text-base leading-8 text-slate-300">{subtitle}</p>
      </div>
    </div>
  );
}

export default PageShell;
