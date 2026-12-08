import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, formatDate } from "../api/client.js";
import Button from "../components/Button.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const { toast } = useAuth();

  const loadAppointments = useCallback(async () => {
    try {
      const { appointments: items } = await api("/api/appointments");
      setAppointments(items);
      setError("");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadAppointments(); }, [loadAppointments]);

  async function cancelAppointment(id) {
    if (!window.confirm("Cancel this appointment?")) return;
    try {
      await api(`/api/appointments/${id}/cancel`, { method: "PATCH" });
      toast("Appointment cancelled.");
      await loadAppointments();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <section className="page-shell">
      <div className="mb-8">
        <span className="eyebrow">Your care, all in one place</span>
        <h1 className="page-title">My appointments</h1>
        <p className="mt-2 text-sm text-muted">Keep track of your upcoming visits and manage your bookings.</p>
      </div>
      {error && <p className="mb-4 rounded-xl bg-red-50 p-4 text-sm text-red-700" role="alert">{error}</p>}
      {loading ? <p className="text-sm text-muted">Loading your appointments…</p> : appointments.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 px-5 py-12 text-center">
          <h2 className="font-display text-lg font-bold text-navy">No appointments yet</h2>
          <p className="mt-2 text-sm text-muted">When you book a visit, it will show up here.</p>
          <Link to="/doctors" className="mt-5 inline-flex"><Button>Find a doctor</Button></Link>
        </div>
      ) : (
        <div className="space-y-3">
          {appointments.map((appointment) => {
            const date = new Date(`${appointment.date}T00:00:00`);
            const active = appointment.status === "booked";
            return (
              <article key={appointment.id} className="grid grid-cols-[56px_1fr] items-center gap-4 rounded-2xl border border-slate-200 p-4 sm:grid-cols-[64px_1fr_auto] sm:p-5">
                <div className="rounded-xl bg-brand-50 px-2 py-2 text-center text-[10px] font-bold text-brand-600">
                  {date.toLocaleDateString(undefined, { month: "short" }).toUpperCase()}
                  <strong className="mt-0.5 block text-xl">{date.getDate()}</strong>
                </div>
                <div>
                  <h2 className="font-display font-bold text-navy">{appointment.doctor_name}</h2>
                  <p className="mt-1 text-xs leading-5 text-muted">{appointment.specialization} · {formatDate(appointment.date)} at {appointment.time}</p>
                  <span className={`mt-2 inline-flex text-xs font-bold ${active ? "text-emerald-700" : "text-slate-400"}`}>{active ? "Confirmed" : "Cancelled"}</span>
                </div>
                {active && <button className="col-start-2 justify-self-start rounded-lg border border-red-200 px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-50 sm:col-start-auto" type="button" onClick={() => cancelAppointment(appointment.id)}>Cancel booking</button>}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
