import { Link, useLocation } from "react-router-dom";
import Button from "../components/Button.jsx";
import { formatDate } from "../api/client.js";

export default function ConfirmationPage() {
  const appointment = useLocation().state?.appointment;
  return (
    <section className="page-shell max-w-2xl">
      <div className="rounded-3xl border border-slate-200 bg-white px-6 py-12 text-center shadow-card sm:px-10">
        <span className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-full bg-emerald-50 text-3xl font-bold text-emerald-700" aria-hidden="true">✓</span>
        <span className="eyebrow">All set</span>
        <h1 className="page-title">Appointment confirmed!</h1>
        {appointment ? (
          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted">
            {appointment.doctor_name} · {appointment.specialization}<br />
            {formatDate(appointment.date)} at {appointment.time}
          </p>
        ) : (
          <p className="mt-3 text-sm text-muted">Your appointment is saved. View your appointments for the latest details.</p>
        )}
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link to="/appointments"><Button>View my appointments</Button></Link>
          <Link to="/doctors"><Button variant="outline">Find another doctor</Button></Link>
        </div>
      </div>
    </section>
  );
}
