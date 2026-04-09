export const doctype = {
  User: "User",
  Customer: "Customer",
  Vehicle: "Subsi Vehicle",
  SubscriptionVehicle: "Subscription Vehicle",
  WashSession: "Wash Session",
  WashBay: "Wash Bay",
  Subscription: "Subscription",
  Bay: "Bay",
  SalesInvoice: "Sales Invoice",
  WashPlan: "Wash Plan",
} as const;

export type DocType = typeof doctype[keyof typeof doctype];
