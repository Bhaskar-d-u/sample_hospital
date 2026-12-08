import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { api, localDateString } from "../api/client.js";
import Button from "../components/Button.jsx";

export default function BookingPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState(String(location.state?.doctorId || ""));
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState([]);
  const [time, setTime] = useState("");
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/api/doctors")
      .then(({ doctors: items }) => setDoctors(items))
      .catch((requestError) => setError(requestError.message));
  }, []);

  useEffect(() => {
    setTime("");
    setSlots([]);
    setError("");
    if (!doctorId || !date) return undefined;
    let active = true;
    setLoadingSlots(true);
    api(`/api/doctors/availability?doctorId=${encodeURIComponent(doctorId)}&date=${encodeURIComponent(date)}`)
      .then(({ slots: available }) => {
        if (active) setSlots(available);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoadingSlots(false);
      });
    return () => { active = false; };
  }, [doctorId, date]);

  async function submit(event) {
    event.preventDefault();
    setError("");
    try {
      const { appointment } = await api("/api/appointments", {
        method: "POST",
        body: JSON.stringify({ doctorId: Number(doctorId), date, time }),
      });
      navigate("/confirmation", { state: { appointment } });
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <section className="page-shell max-w-3xl">
      <Link to="/doctors" className="text-sm font-bold text-slate-500 hover:text-brand-600">← Back to doctors</Link>
      <div className="mb-7 mt-6">
        <span className="eyebrow">Make it official</span>
        <h1 className="page-title">Book an appointment</h1>
        <p className="mt-2 text-sm text-muted">Choose your doctor, then find a time that works for you.</p>
      </div>
      <form className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:p-8" onSubmit={submit}>
        <label className="form-label">
          Doctor
          <select className="form-input" required value={doctorId} onChange={(event) => setDoctorId(event.target.value)}>
            <option value="">Choose a doctor</option>
            {doctors.map((doctor) => <option value={doctor.id} key={doctor.id}>{doctor.name} — {doctor.specialization}</option>)}
          </select>
        </label>
        <label className="form-label mt-5">
          Date
          <input className="form-input" type="date" min={localDateString()} value={date} onChange={(event) => setDate(event.target.value)} required />
        </label>
        <fieldset className="mt-6">
          <legend className="mb-3 text-sm font-bold text-navy">Available times</legend>
          {!doctorId || !date ? <p className="text-sm text-muted">Choose a doctor and date to see available times.</p> : null}
          {loadingSlots && <p className="text-sm text-muted" role="status">Checking available times…</p>}
          {!loadingSlots && doctorId && date && slots.length === 0 && <p className="text-sm text-muted">No times are available. Please choose another date.</p>}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {slots.map((slot) => (
              <button
                type="button"
                key={slot}
                aria-pressed={time === slot}
                onClick={() => setTime(slot)}
                className={`min-h-11 rounded-xl border px-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${time === slot ? "border-brand-500 bg-brand-50 text-brand-600" : "border-slate-200 text-slate-600 hover:border-brand-500"}`}
              >
                {slot}
              </button>
            ))}
          </div>
        </fieldset>
        {error && <p className="mt-4 text-sm text-red-600" role="alert">{error}</p>}
        <Button type="submit" className="mt-6 w-full" disabled={!doctorId || !date || !time}>Confirm appointment <span aria-hidden="true">→</span></Button>
        <p className="mt-3 text-center text-xs text-muted">Your appointment details will appear in My appointments.</p>
      </form>
    </section>
  );
}
