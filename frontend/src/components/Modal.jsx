import { useEffect } from "react";

export default function Modal({
  title,
  subtitle,
  onClose,
  closeOnBackdrop = true,
  children,
}) {
  // Close with the Escape key.
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-[#30243c]/50 px-4 py-6 backdrop-blur-sm"
      onClick={closeOnBackdrop ? onClose : undefined}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className="max-h-full w-full max-w-lg overflow-y-auto rounded-2xl border border-white/70 bg-[#fffdfb] p-6 shadow-2xl"
      >
        <h2 className="text-2xl font-bold tracking-tight text-[#30243c]">
          {title}
        </h2>
        {subtitle && <p className="mt-1 text-sm text-[#6b5a78]">{subtitle}</p>}
        <div className="mt-5">{children}</div>
      </div>
    </div>
  );
}
