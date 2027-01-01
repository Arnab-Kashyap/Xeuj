import { CircleDot, Droplets, Route, Trash2 } from "lucide-react";

export const STATUSES = ["Pending", "Under Review", "Assigned", "In Progress", "Resolved"];
export const DEPARTMENTS = ["Pending", "PWD", "Municipality"];

export const timelineSteps = ["Reported", "Assigned", "In Progress", "Resolved"];
export const lastStep = timelineSteps.length - 1;

const statusToStep = {
  pending: 0,
  "under review": 0,
  assigned: 1,
  "in progress": 2,
  resolved: 3,
};

const categoryConfig = {
  road: { label: "Road", icon: Route },
  waste: { label: "Waste", icon: Trash2 },
  drainage: { label: "Drainage", icon: Droplets },
  other: { label: "Other", icon: CircleDot },
};

export const getStepFromStatus = (status) =>
  statusToStep[status?.toLowerCase()] ?? 0;

export const getCategory = (category) =>
  categoryConfig[category?.toLowerCase()] || {
    label: category || "Report",
    icon: CircleDot,
  };

export const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "Not available";

export const formatDateTime = (value) =>
  value
    ? new Date(value).toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "Not available";