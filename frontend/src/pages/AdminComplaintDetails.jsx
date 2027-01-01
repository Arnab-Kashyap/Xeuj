import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Building2, Calendar, ChevronDown, Clock, MapPin, Trash2 } from "lucide-react";
import ComplaintTimeline from "../components/ComplaintTimeline";
import LocationMap from "../components/LocationMap";
import Reveal from "../components/Reveal";
import {
  getComplaintById,
  updateStatus,
  assignDepartment,
  deleteComplaint,
} from "../services/complaintService";
import {
  STATUSES,
  DEPARTMENTS,
  getCategory,
  getStepFromStatus,
  formatDateTime,
} from "../utils/complaintHelpers";

const card = "bg-[#FAF9F4] border border-[#E8EBDF] rounded-2xl shadow-sm p-5 md:p-8";
const fieldLabel = "text-xs uppercase tracking-wide text-[#31583B]/60 mb-2";

function DetailField({ title, icon: Icon, children }) {
  return (
    <div>
      <p className={fieldLabel}>{title}</p>
      <div className="flex items-start gap-2 text-base text-[#31583B]">
        {Icon && <Icon size={17} className="mt-1 shrink-0" />}
        <span className="break-words">{children}</span>
      </div>
    </div>
  );
}

function SelectField({ title, value, options, onChange, disabled }) {
  return (
    <div>
      <p className={fieldLabel}>{title}</p>
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          className="appearance-none w-full bg-[#F5F3EC] border border-[#D9DDD0] rounded-lg px-4 py-2.5 pr-10 text-sm text-[#31583B] focus:outline-none focus:border-[#31583B] cursor-pointer disabled:opacity-60"
        >
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <ChevronDown
          size={16}
          className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#31583B]"
        />
      </div>
    </div>
  );
}

function AdminComplaintDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState("");

  const loadComplaint = useCallback(async () => {
    const data = await getComplaintById(id);
    setComplaint(data.complaint);
  }, [id]);

  useEffect(() => {
    setLoading(true);
    setError(false);

    loadComplaint()
      .catch((err) => {
        console.error("Failed to fetch complaint:", err);
        setError(true);
      })
      .finally(() => setLoading(false));
  }, [loadComplaint]);

  const runAction = async (action, failureMessage) => {
    setSaving(true);
    setActionError("");

    try {
      await action();
      await loadComplaint();
    } catch (err) {
      console.error(failureMessage, err);
      setActionError(failureMessage);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this complaint?")) return;

    setSaving(true);
    setActionError("");

    try {
      await deleteComplaint(id);
      navigate("/admin/dashboard");
    } catch (err) {
      console.error("Failed to delete complaint:", err);
      setActionError("Could not delete the complaint.");
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F5F3EC]">
        <div className="w-10 h-10 border-4 border-[#E8EBDF] border-t-[#31583B] rounded-full animate-spin" />
        <p className="mt-4 text-[#31583B]/80">Loading complaint...</p>
      </div>
    );
  }

  if (error || !complaint) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F3EC] px-6">
        <div className="bg-[#FAF9F4] border border-[#E8EBDF] rounded-2xl p-8 text-center max-w-md">
          <h2 className="text-xl font-serif font-light text-[#31583B]">
            We could not load this complaint.
          </h2>
          <p className="text-[#31583B]/80 mt-2">
            It may have been removed, or the server is unavailable.
          </p>
          <Link
            to="/admin/dashboard"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#31583B] hover:text-[#202923] transition mt-6"
          >
            <ArrowLeft size={16} />
            Back to dashboard
          </Link>
        </div>
      </div>
    );
  }

  const category = getCategory(complaint.category);
  const CategoryIcon = category.icon;
  const { lat, lng } = complaint.coordinates || {};
  const hasCoordinates = lat != null && lng != null;
  const currentStep = getStepFromStatus(complaint.status);

  return (
    <div className="min-h-screen bg-[#F5F3EC] px-4 sm:px-6 py-6 md:py-10">
      <div className="max-w-5xl 2xl:max-w-6xl mx-auto">
        <Reveal>
          <Link
            to="/admin/dashboard"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#31583B] hover:text-[#202923] transition mb-8 md:mb-10"
          >
            <ArrowLeft size={16} />
            Back to dashboard
          </Link>

          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-5 md:gap-6 mb-8 md:mb-10">
            <div className="min-w-0">
              <div className="flex items-center gap-3 mb-4">
                <span className="h-px w-10 bg-[#31583B]" />
                <p className="text-xs font-semibold tracking-[0.25em] uppercase text-[#31583B]">
                  Complaint Review
                </p>
              </div>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-light text-[#31583B] mb-3 break-words">
                {complaint.title}
              </h1>
              <p className="text-[#31583B]/80 text-base md:text-lg">
                Review this report, update its status and assign the right department.
              </p>
            </div>

            <span className="self-start inline-flex rounded-full bg-[#E8EBDF] px-4 py-2 text-xs font-medium tracking-wide text-[#31583B] whitespace-nowrap">
              ID: {complaint.complaintId}
            </span>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className={card}>
            <div className="grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-5 md:gap-6 md:items-end">
              <SelectField
                title="Update status"
                value={complaint.status || "Pending"}
                options={STATUSES}
                disabled={saving}
                onChange={(value) =>
                  runAction(() => updateStatus(id, value), "Could not update the status.")
                }
              />

              <SelectField
                title="Assign department"
                value={complaint.department || "Pending"}
                options={DEPARTMENTS}
                disabled={saving}
                onChange={(value) =>
                  runAction(
                    () => assignDepartment(id, value),
                    "Could not assign the department."
                  )
                }
              />

              <button
                onClick={handleDelete}
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 text-sm font-medium text-[#B4433C] border border-[#EBC7C2] bg-[#FBF1EF] hover:bg-[#F6E2DE] rounded-lg px-4 py-2.5 transition disabled:opacity-60"
              >
                <Trash2 size={15} />
                Delete complaint
              </button>
            </div>

            <div className="mt-4 min-h-[20px]">
              {saving && <p className="text-sm text-[#31583B]/70">Saving changes...</p>}
              {actionError && <p className="text-sm text-[#B4433C]">{actionError}</p>}
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.15}>
          <div className={`${card} mt-6 md:mt-8`}>
            <div className="flex flex-col md:flex-row gap-6 md:gap-8">
              <div className="w-full md:w-80 h-52 sm:h-60 md:h-64 shrink-0 rounded-xl overflow-hidden bg-[#E8EBDF] flex items-center justify-center">
                {complaint.image ? (
                  <img src={complaint.image} alt={complaint.title} className="w-full h-full object-cover" />
                ) : (
                  <MapPin size={32} className="text-[#31583B]" />
                )}
              </div>

              <div className="flex-1 min-w-0 grid grid-cols-1 sm:grid-cols-2 gap-x-6 md:gap-x-10 gap-y-6 md:gap-y-7 md:border-l md:border-[#E8EBDF] md:pl-10">
                <DetailField title="Category" icon={CategoryIcon}>
                  {category.label}
                </DetailField>

                <DetailField title="Location" icon={MapPin}>
                  {complaint.location || "Not specified"}
                </DetailField>

                <DetailField title="Department" icon={Building2}>
                  {complaint.department || "Not yet assigned"}
                </DetailField>

                <DetailField title="Reported on" icon={Calendar}>
                  {formatDateTime(complaint.createdAt)}
                </DetailField>

                <DetailField title="Last updated" icon={Clock}>
                  {formatDateTime(complaint.updatedAt)}
                </DetailField>

                <DetailField title="Coordinates">
                  {hasCoordinates
                    ? `${lat.toFixed(5)}, ${lng.toFixed(5)}`
                    : "Not available"}
                </DetailField>

                <div className="sm:col-span-2">
                  <DetailField title="Description">
                    {complaint.description || "No description provided."}
                  </DetailField>
                </div>
              </div>
            </div>
          </div>
        </Reveal>

        {hasCoordinates && (
          <Reveal delay={0.2}>
            <div className={`${card} mt-6 md:mt-8`}>
              <h2 className="text-xl md:text-2xl font-serif font-light text-[#31583B] mb-5 md:mb-6">
                Exact Location
              </h2>
              <LocationMap latitude={lat} longitude={lng} readOnly onLocationChange={() => {}} />
            </div>
          </Reveal>
        )}

        <Reveal delay={0.25}>
          <div className={`${card} mt-6 md:mt-8`}>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-8 md:mb-10">
              <h2 className="text-xl md:text-2xl font-serif font-light text-[#31583B]">
                Progress Timeline
              </h2>
              <p className="text-sm text-[#31583B]/80">
                Current status:{" "}
                <span className="font-medium text-[#31583B]">
                  {complaint.status || "Pending"}
                </span>
              </p>
            </div>

            <ComplaintTimeline currentStep={currentStep} createdAt={complaint.createdAt} />
          </div>
        </Reveal>
      </div>
    </div>
  );
}

export default AdminComplaintDetails;