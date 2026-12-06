export default function GlobalLoading() {
  return (
    <div className="min-h-[100dvh] bg-[#F3EEE3] flex flex-col items-center justify-center px-4">
      <div className="bezel-outer p-2">
        <div className="bezel-inner px-8 py-6 flex flex-col items-center gap-4">
          <div className="relative w-12 h-12">
            <div className="absolute inset-0 rounded-full border-4 border-[#111111]/15" />
            <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-[#D9541E] border-r-[#111111] animate-spin" />
          </div>
          <div className="text-center">
            <p className="font-display font-bold text-lg text-[#111111]">Cloud Loop</p>
            <p className="text-xs font-mono uppercase tracking-widest text-[#4E463D] mt-0.5">
              Loading opportunities...
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
