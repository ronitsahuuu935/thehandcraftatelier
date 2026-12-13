import test from "node:test";
import assert from "node:assert/strict";
import {
  customOrderMetrics,
  customOrderPayload,
  isCustomOrderEnquiry,
} from "../src/lib/custom-orders.js";

test("custom order payload trims customer input and accepts supported request types", () => {
  assert.equal(isCustomOrderEnquiry("Custom Embroidery"), true);
  assert.deepEqual(
    customOrderPayload({
      name: "  Mira Patel ",
      email: " mira@example.com ",
      enquiry: "Personalized Order",
      message: "  Please personalize a gift. ",
    }),
    {
      name: "Mira Patel",
      email: "mira@example.com",
      enquiry_type: "Personalized Order",
      message: "Please personalize a gift.",
    },
  );
});

test("custom order payload rejects invalid type, email, and oversized text", () => {
  const valid = {
    name: "Mira",
    email: "mira@example.com",
    enquiry: "Custom Embroidery",
    message: "A design idea",
  };
  assert.throws(() => customOrderPayload({ ...valid, enquiry: "General Enquiry" }));
  assert.throws(() => customOrderPayload({ ...valid, email: "not-an-email" }));
  assert.throws(() => customOrderPayload({ ...valid, message: "x".repeat(3001) }));
});

test("custom order metrics reflect saved request statuses", () => {
  assert.deepEqual(
    customOrderMetrics([
      { status: "Pending" },
      { status: "In Progress" },
      { status: "Completed" },
      { status: "Pending Approval" },
      { status: "Declined" },
    ]),
    { total: 5, pending: 1, inProgress: 1, completed: 1, pendingApproval: 1 },
  );
});
