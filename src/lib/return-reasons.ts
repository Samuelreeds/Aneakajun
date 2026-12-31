/** Reasons for coming back, shared by the homepage cards and the Start here planner. */
export const RETURN_REASONS = ["work", "business", "invest", "volunteer", "live", "family", "retire", "exploring"] as const;
export type ReturnReason = (typeof RETURN_REASONS)[number];

export const REASON_ICON: Record<ReturnReason, string> = {
  work: "briefcase",
  business: "building",
  invest: "finance",
  volunteer: "social-enterprise",
  live: "home",
  family: "users",
  retire: "sun",
  exploring: "compass",
};
