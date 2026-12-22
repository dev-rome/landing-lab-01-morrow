export interface Note {
  text: string;
  tilt: string;
  done?: boolean;
  rank?: number;
}

export interface PlanItem {
  task: string;
  why: string;
}

export const notes: Note[] = [
  { text: "pls fix onboarding email??", tilt: "-6deg", rank: 3 },
  { text: "investor update — due Fri", tilt: "4deg", rank: 2 },
  { text: "CSV export breaks >10k rows", tilt: "-3deg", rank: 1 },
  { text: "renew domain (done)", tilt: "2deg", done: true },
  { text: "lunch w/ Sam re: hiring", tilt: "-2deg" },
  { text: "try a new standup format?", tilt: "5deg" },
];

export const plan: PlanItem[] = [
  { task: "Fix CSV export", why: "Blocks 3 paying customers this week." },
  { task: "Send investor update", why: "Due Friday; needs export numbers from 01." },
  { task: "Rewrite onboarding email", why: "Day-2 drop-off is your biggest leak." },
];

export const planDate = "Tue 22 Dec";
