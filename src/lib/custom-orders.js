export const CUSTOM_ORDER_TYPES = ["Custom Embroidery", "Personalized Order"];
export const CUSTOM_ORDER_STATUSES = [
  "Pending",
  "In Progress",
  "Pending Approval",
  "Completed",
  "Declined",
];

export const isCustomOrderEnquiry = (enquiry) => CUSTOM_ORDER_TYPES.includes(enquiry);

export function customOrderPayload({ name, email, enquiry, message }) {
  const values = {
    name: String(name || "").trim(),
    email: String(email || "").trim(),
    enquiry_type: String(enquiry || "").trim(),
    message: String(message || "").trim(),
  };
  if (!values.name || values.name.length > 100) {
    throw new Error("Enter a name of 1 to 100 characters.");
  }
  if (
    !values.email ||
    values.email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)
  ) {
    throw new Error("Enter a valid email address.");
  }
  if (!isCustomOrderEnquiry(values.enquiry_type)) {
    throw new Error("Choose a custom order enquiry type.");
  }
  if (!values.message || values.message.length > 3000) {
    throw new Error("Enter request details of 1 to 3000 characters.");
  }
  return values;
}

export function customOrderMetrics(requests) {
  return requests.reduce(
    (counts, request) => {
      const status = request.status;
      counts.total += 1;
      if (status === "Pending") counts.pending += 1;
      if (status === "In Progress") counts.inProgress += 1;
      if (status === "Completed") counts.completed += 1;
      if (status === "Pending Approval") counts.pendingApproval += 1;
      return counts;
    },
    { total: 0, pending: 0, inProgress: 0, completed: 0, pendingApproval: 0 },
  );
}
