/**
 * Root loading component
 * Shown while the root layout is loading
 * Uses Next.js Suspense automatically
 */
export default function Loading() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-[#030510]">
      <div className="flex flex-col items-center gap-4">
        <div className="logo-glyph animate-spin" />
        <p className="text-[#f2f5ff] text-lg font-medium">Loading...</p>
      </div>
    </div>
  );
}

