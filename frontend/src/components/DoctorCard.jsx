import Button from "./Button.jsx";

export default function DoctorCard({ doctor, onBook }) {
  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-1 hover:shadow-card">
      <img className="h-56 w-full object-cover" src={doctor.photo} alt={`Portrait of ${doctor.name}`} loading="lazy" />
      <div className="p-5">
        <span className="inline-flex rounded-full bg-brand-50 px-3 py-1 text-[11px] font-bold text-brand-600">{doctor.specialization}</span>
        <h2 className="mt-3 font-display text-lg font-extrabold text-navy">{doctor.name}</h2>
        <p className="mt-1 text-sm text-slate-600">{doctor.qualifications}</p>
        <p className="mt-3 min-h-10 text-sm leading-6 text-muted">{doctor.bio}</p>
        <div className="my-4 flex items-center justify-between text-xs text-slate-600">
          <span><strong className="text-navy">{doctor.experience} years</strong> experience</span>
          <span className="font-semibold text-emerald-700">● Available</span>
        </div>
        <Button className="w-full" onClick={() => onBook(doctor)}>Book appointment <span aria-hidden="true">→</span></Button>
      </div>
    </article>
  );
}
