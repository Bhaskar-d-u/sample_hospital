import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { api } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import DoctorCard from "../components/DoctorCard.jsx";

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState([]);
  const [specializations, setSpecializations] = useState([]);
  const [selected, setSelected] = useState("");
  const [error, setError] = useState("");
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, openAuth } = useAuth();

  useEffect(() => {
    const filter = searchParams.get("specialization") || "";
    setSelected(filter);
  }, [searchParams]);

  useEffect(() => {
    api("/api/doctors")
      .then(({ doctors: items, specializations: options }) => {
        setDoctors(items);
        setSpecializations(options);
      })
      .catch((requestError) => setError(requestError.message));
  }, []);

  const visibleDoctors = useMemo(
    () => selected ? doctors.filter((doctor) => doctor.specialization === selected) : doctors,
    [doctors, selected],
  );

  function bookDoctor(doctor) {
    const destination = { pathname: "/book", state: { doctorId: doctor.id } };
    if (!user) {
      openAuth("login", destination);
      return;
    }
    navigate(destination);
  }

  return (
    <section className="page-shell">
      <div className="mb-8">
        <span className="eyebrow">Meet your care team</span>
        <h1 className="page-title">Find the right doctor</h1>
        <p className="mt-2 text-sm text-muted">Experienced specialists. Thoughtful care. A time that works for you.</p>
      </div>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <label htmlFor="specialty-filter" className="text-sm font-bold text-ink">Filter by specialty</label>
        <select id="specialty-filter" className="form-input w-full sm:w-64" value={selected} onChange={(event) => setSelected(event.target.value)}>
          <option value="">All specialties</option>
          {specializations.map((specialty) => <option value={specialty} key={specialty}>{specialty}</option>)}
        </select>
        <span className="ml-auto text-xs text-muted" aria-live="polite">{visibleDoctors.length} {visibleDoctors.length === 1 ? "doctor" : "doctors"}</span>
      </div>
      {error && <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700" role="alert">{error}</p>}
      {!error && doctors.length === 0 && <p className="text-sm text-muted">Loading doctors…</p>}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visibleDoctors.map((doctor) => <DoctorCard key={doctor.id} doctor={doctor} onBook={bookDoctor} />)}
      </div>
    </section>
  );
}
