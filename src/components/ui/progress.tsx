export function Progress({ value }: { value: number }) {
  const clamped = Math.min(100, Math.max(0, value));

  return (
    <div className="h-2.5 w-full overflow-hidden rounded-full bg-neutral-100">
      <div
        className="h-full rounded-full bg-dayglow-yellow transition-all"
        style={{ width: clamped + "%" }}
      />
    </div>
  );
}
