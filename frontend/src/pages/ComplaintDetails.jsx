import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Building2, Calendar, MapPin } from "lucide-react";
import ComplaintTimeline from "../components/ComplaintTimeline";
import Reveal from "../components/Reveal";
import { getComplaintById } from "../services/complaintService";
import {
  getCategory,
  getStepFromStatus,
  formatDate,
} from "../utils/complaintHelpers";

const card = "bg-[#FAF9F4] border border-[#E8EBDF] rounded-2xl p-5 md:p-8";
const fieldLabel = "text-xs uppercase tracking-wide text-[#31583B]/60 mb-2";

function DetailField({ label, icon: Icon, children }) {
  return (
    <div>
      <p className={fieldLabel}>{label}</p>
      <div className="flex items-start gap-2 text-base text-[#31583B]">
        {Icon && <Icon size={17} className="mt-1 shrink-0" />}
        <span className="break-words">{children}</span>
      </div>
    </div>
  );
}

function ComplaintDetails() {
  const { id } = useParams();

  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError(false);

    getComplaintById(id)
      .then((data) => setComplaint(data.complaint))
      .catch((err) => {
        console.error("Failed to fetch complaint:", err);
        setError(true);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F3EC] pt-28">
        <p className="text-[#31583B]/80">Loading complaint...</p>
      </div>
    );
  }

  if (error || !complaint) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F3EC] px-6 pt-28">
        <div className="bg-[#FAF9F4] border border-[#E8EBDF] rounded-2xl p-8 text-center max-w-md">
          <h2 className="text-xl font-serif font-light text-[#31583B]">
            We could not load this complaint.
          </h2>
          <p className="text-[#31583B]/80 mt-2">
            It may have been removed, or the server is unavailable.
          </p>
          <Link
            to="/track"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#31583B] hover:text-[#202923] transition mt-6"
          >
            <ArrowLeft size={16} />
            Back to complaints
          </Link>
        </div>
      </div>
    );
  }

  const category = getCategory(complaint.category);
  const CategoryIcon = category.icon;
  const currentStep = getStepFromStatus(complaint.status);

  return (
    <div className="min-h-screen bg-[#F5F3EC] pt-28 pb-16 md:pt-32 md:pb-20 px-6">
      <div className="max-w-5xl 2xl:max-w-6xl mx-auto">
        <Reveal>
          <Link
            to="/track"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#31583B] hover:text-[#202923] transition mb-8 md:mb-10"
          >
            <ArrowLeft size={16} />
            Back to complaints
          </Link>

          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-5 md:gap-6 mb-8 md:mb-10">
            <div className="min-w-0">
              <div className="flex items-center gap-3 mb-4">
                <span className="h-px w-10 bg-[#31583B]" />
                <p className="text-xs font-semibold tracking-[0.25em] uppercase text-[#31583B]">
                  Complaint Details
                </p>
              </div>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-light text-[#31583B] mb-3 break-words">
                {complaint.title}
              </h1>
              <p className="text-[#31583B]/80 text-base md:text-lg">
                Here's the current status of your complaint and the progress made so far.
              </p>
            </div>

            <span className="self-start inline-flex rounded-full bg-[#E8EBDF] px-4 py-2 text-xs font-medium tracking-wide text-[#31583B] whitespace-nowrap">
              ID: {complaint.complaintId}
            </span>
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className={card}>
            <div className="flex flex-col md:flex-row gap-6 md:gap-8">
              <div className="w-full md:w-80 h-52 sm:h-60 md:h-64 shrink-0 rounded-xl overflow-hidden bg-[#E8EBDF] flex items-center justify-center">
                {complaint.image ? (
                  <img
                    src={complaint.image}
                    alt={complaint.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <MapPin size={32} className="text-[#31583B]" />
                )}
              </div>

              <div className="flex-1 min-w-0 grid grid-cols-1 sm:grid-cols-2 gap-x-6 md:gap-x-10 gap-y-6 md:gap-y-7 md:border-l md:border-[#E8EBDF] md:pl-10">
                <DetailField label="Category" icon={CategoryIcon}>
                  {category.label}
                </DetailField>

                <DetailField label="Location" icon={MapPin}>
                  {complaint.location || "Not specified"}
                </DetailField>

                <DetailField label="Department" icon={Building2}>
                  {complaint.department || "Not yet assigned"}
                </DetailField>

                <DetailField label="Reported on" icon={Calendar}>
                  {formatDate(complaint.createdAt)}
                </DetailField>

                <div className="sm:col-span-2">
                  <DetailField label="Description">
                    {complaint.description || "No description provided."}
                  </DetailField>
                </div>
              </div>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.2}>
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

export default ComplaintDetails;