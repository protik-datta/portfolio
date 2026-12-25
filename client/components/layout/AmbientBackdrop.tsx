export function AmbientBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Subtle cool emerald & sky radial ambient glow matching dark slate palette */}
      <div className="absolute -top-40 left-1/4 h-[28rem] w-[28rem] rounded-full bg-primary/[0.045] blur-3xl" />
      <div className="absolute top-1/3 -right-32 h-[26rem] w-[26rem] rounded-full bg-accent/[0.045] blur-3xl" />
      <div className="absolute bottom-0 left-1/3 h-[22rem] w-[32rem] rounded-full bg-primary/[0.03] blur-3xl" />
    </div>
  );
}
