import { useNavigate } from "react-router-dom";
import Button from "../components/Button.jsx";

const specialties = [
  ["✚", "General Medicine"],
  ["♡", "Cardiology"],
  ["✧", "Dermatology"],
  ["☺", "Pediatrics"],
  ["⌁", "Orthopedics"],
];

export default function HomePage() {
  const navigate = useNavigate();
  return (
    <>
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-12 sm:px-8 md:grid-cols-2 md:py-16">
        <div className="max-w-xl">
          <span className="eyebrow"><span className="h-2 w-2 rounded-full bg-emerald-400" /> Care that fits your life</span>
          <h1 className="mt-5 font-display text-4xl font-extrabold leading-tight tracking-tight text-navy sm:text-5xl lg:text-6xl">
            Good health starts with <span className="text-brand-500">the right care.</span>
          </h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-muted">Find trusted doctors, choose a time that works for you, and feel confident about your next step.</p>
          <Button className="mt-7 min-h-12" onClick={() => navigate("/doctors")}>Book an appointment <span aria-hidden="true">→</span></Button>
          <div className="mt-8 flex items-center gap-4">
            <div className="flex -space-x-2" aria-hidden="true">
              {["MC", "JW", "SP"].map((initials, index) => <span key={initials} className={`grid h-9 w-9 place-items-center rounded-full border-2 border-white text-[10px] font-bold ${index === 0 ? "bg-blue-100 text-blue-700" : index === 1 ? "bg-orange-100 text-orange-700" : "bg-violet-100 text-violet-700"}`}>{initials}</span>)}
            </div>
            <p className="text-xs leading-5 text-muted"><strong className="text-ink">Care from people who care.</strong><br />Experienced doctors, one simple place.</p>
          </div>
        </div>

        <div className="relative mx-auto flex h-[330px] w-full max-w-lg items-end justify-center overflow-hidden rounded-t-[11rem] rounded-b-3xl bg-gradient-to-br from-blue-100 via-sky-50 to-emerald-50 sm:h-[420px]">
          <div className="absolute right-10 top-10 h-48 w-48 rounded-full bg-blue-200/60 sm:right-16 sm:h-56 sm:w-56" />
          <span className="absolute left-12 top-14 text-3xl text-sky-400">✚</span>
          <div className="absolute left-4 top-28 z-10 rounded-xl border border-white bg-white/95 p-3 shadow-card sm:left-8">
            <span className="flex items-center gap-2 text-xs font-bold text-navy"><span className="grid h-8 w-8 place-items-center rounded-lg bg-mint text-emerald-700">✓</span> Care, made simple</span>
            <span className="ml-10 text-[10px] text-muted">Appointments that work for you</span>
          </div>
          <div className="relative z-0 flex h-[78%] w-56 flex-col items-center">
            <div className="absolute top-5 h-32 w-32 rounded-t-[48%] bg-slate-700" />
            <div className="absolute top-12 z-10 h-28 w-24 rounded-[45%] bg-[#d99b76]">
              <span className="absolute left-7 top-10 text-xs text-slate-700">• &nbsp; •</span>
              <span className="absolute left-10 top-[4.5rem] h-2 w-5 rounded-b-full border-b-2 border-[#8e4f43]" />
            </div>
            <div className="absolute top-36 z-10 h-9 w-9 bg-[#c98665]" />
            <div className="absolute bottom-[-18px] h-48 w-56 rounded-t-[5rem] bg-white shadow-inner">
              <div className="absolute left-[4.8rem] top-0 h-20 w-16 bg-brand-500 [clip-path:polygon(0_0,100%_0,50%_100%)]" />
              <span className="absolute right-8 top-16 text-xl text-sky-600">✚</span>
              <span className="absolute left-10 top-5 h-14 w-7 rounded-b-full border-[3px] border-t-0 border-emerald-600" />
            </div>
          </div>
          <div className="absolute bottom-16 right-3 rounded-lg bg-white px-3 py-2 text-xs font-bold text-slate-600 shadow-card sm:right-8"><span className="mr-1 text-amber-400">✦</span> Here for your health</div>
        </div>
      </section>

      <section className="border-y border-slate-100 bg-slate-50/70">
        <div className="mx-auto flex max-w-7xl gap-7 overflow-x-auto px-5 py-6 sm:justify-between sm:px-8">
          {specialties.map(([icon, label]) => (
            <button key={label} type="button" className="flex shrink-0 items-center gap-2 text-sm font-semibold text-slate-600 hover:text-brand-600" onClick={() => navigate(`/doctors?specialization=${encodeURIComponent(label)}`)}>
              <span className="text-xl text-brand-500" aria-hidden="true">{icon}</span>{label}
            </button>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
        <div className="mb-9 text-center">
          <span className="eyebrow">A better way to get care</span>
          <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-navy">Care in three simple steps</h2>
          <p className="mt-2 text-sm text-muted">From finding a specialist to meeting your doctor, we make it easy.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            ["01", "⌕", "Find your doctor", "Browse experienced doctors across the specialties you need.", "bg-blue-50 text-brand-500"],
            ["02", "▦", "Choose your time", "Pick a convenient appointment slot that fits your schedule.", "bg-emerald-50 text-emerald-600"],
            ["03", "♡", "Feel looked after", "Get the personal attention and care you deserve.", "bg-orange-50 text-orange-600"],
          ].map(([number, icon, title, copy, colors]) => (
            <article key={number} className="relative rounded-2xl border border-slate-200 p-6">
              <span className="absolute right-6 top-6 text-xs font-extrabold text-slate-300">{number}</span>
              <span className={`mb-5 grid h-12 w-12 place-items-center rounded-xl text-2xl ${colors}`}>{icon}</span>
              <h3 className="font-bold text-navy">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted">{copy}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto mb-16 flex max-w-7xl flex-col items-start justify-between gap-6 rounded-3xl bg-gradient-to-r from-blue-50 to-emerald-50 px-7 py-8 sm:mx-8 sm:flex-row sm:items-center sm:px-10 lg:mx-auto">
        <div><span className="eyebrow">Your next step starts here</span><h2 className="mt-2 font-display text-2xl font-extrabold text-navy">Make time for your health.</h2><p className="mt-2 text-sm text-muted">Find the right doctor and book a visit in just a few clicks.</p></div>
        <Button variant="white" onClick={() => navigate("/doctors")}>Book an appointment <span aria-hidden="true">→</span></Button>
      </section>
    </>
  );
}
