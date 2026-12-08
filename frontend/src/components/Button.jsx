const variants = {
  primary: "bg-brand-500 text-white shadow-sm hover:bg-brand-600 focus-visible:ring-brand-500",
  outline: "border border-slate-200 bg-white text-ink hover:border-brand-500 hover:text-brand-600 focus-visible:ring-brand-500",
  quiet: "text-muted hover:bg-slate-50 hover:text-ink focus-visible:ring-brand-500",
  white: "bg-white text-brand-600 hover:bg-blue-50 focus-visible:ring-white",
};

export default function Button({
  children,
  variant = "primary",
  className = "",
  ...props
}) {
  return (
    <button
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
