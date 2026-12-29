export const interviewStages = [
  {
    id: "requirements",
    title: "Requirements",
    share: 0.15,
    goal: "Agree on what you are building before you design it.",
    prompts: [
      "Which features are in scope, and which are you leaving out?",
      "Who uses this, and what do they do most often?",
      "What matters more here: consistency, availability, or latency?",
    ],
  },
  {
    id: "estimates",
    title: "Estimates",
    share: 0.1,
    goal: "Size the problem so your choices have numbers behind them.",
    prompts: [
      "How many reads and writes per second, on average and at peak?",
      "How much data will you store after one year? After five?",
      "Which of these numbers actually changes your design?",
    ],
  },
  {
    id: "data",
    title: "APIs and System Interface",
    share: 0.2,
    goal: "Define the main endpoints and the data behind them.",
    prompts: [
      "What are the two or three most important API calls?",
      "What are your main entities, and how will you query them?",
      "Which kind of database fits those queries, and why?",
    ],
  },
  {
    id: "architecture",
    title: "High-level design",
    share: 0.25,
    goal: "Draw the path of a request from the user to the data and back.",
    prompts: [
      "Can you trace each requirement through your diagram?",
      "Which steps can happen later, outside the request?",
      "What does each connection carry? Label it.",
    ],
  },
  {
    id: "deep-dive",
    title: "Deep dive",
    share: 0.3,
    goal: "Go deeper on the hardest part, and explain what you chose and why.",
    prompts: [
      "What breaks first when traffic grows ten times?",
      "What happens when this component fails or runs slowly?",
      "What did you give up, and when would you choose differently?",
    ],
  },
] as const;

export type StageId = (typeof interviewStages)[number]["id"];
export type InterviewNotes = Record<StageId, string>;

export const rubric = [
  {
    id: "scope",
    title: "Scoping",
    question: "Did you settle the requirements before designing?",
  },
  {
    id: "numbers",
    title: "Numbers",
    question: "Did your estimates lead to a design decision?",
  },
  {
    id: "data-model",
    title: "API and data model",
    question: "Do your APIs and storage fit how the data is used?",
  },
  {
    id: "design",
    title: "Architecture",
    question: "Does the diagram support every requirement end to end?",
  },
  {
    id: "depth",
    title: "Depth",
    question: "Did you go deep on the hardest part, including failures?",
  },
  {
    id: "reasoning",
    title: "Trade-offs",
    question: "Did you compare options and explain why you chose one?",
  },
] as const;

export type RubricId = (typeof rubric)[number]["id"];

export const scoreLabels = ["Missed it", "Partly", "Solid", "Strong"] as const;
export const maxScore = scoreLabels.length;

export type SelfReview = {
  scores: Partial<Record<RubricId, number>>;
  /** `sortOrder` of each requirement the design covers. */
  coveredRequirements: number[];
  takeaway: string;
};

const maxNoteLength = 20_000;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readText(value: unknown, maxLength = maxNoteLength) {
  return typeof value === "string" ? value.slice(0, maxLength) : "";
}

/** Trade-offs used to be its own stage. Older notes move into the deep dive. */
function readDeepDive(source: Record<string, unknown>) {
  // Leaves room for both, so joining two long notes never cuts any text.
  const deepDive = readText(source["deep-dive"], 2 * maxNoteLength + 100);
  const tradeOffs = readText(source["trade-offs"]);

  if (!tradeOffs.trim()) {
    return deepDive;
  }

  return deepDive.trim()
    ? `${deepDive.trimEnd()}\n\nTrade-offs:\n${tradeOffs}`
    : tradeOffs;
}

export function parseNotes(value: unknown): InterviewNotes {
  const source = isRecord(value) ? value : {};

  return Object.fromEntries(
    interviewStages.map(({ id }) => [
      id,
      id === "deep-dive" ? readDeepDive(source) : readText(source[id]),
    ]),
  ) as InterviewNotes;
}

export function parseSelfReview(value: unknown): SelfReview {
  const source = isRecord(value) ? value : {};
  const rawScores = isRecord(source.scores) ? source.scores : {};
  const scores: SelfReview["scores"] = {};

  for (const { id } of rubric) {
    const score = rawScores[id];

    if (
      typeof score === "number" &&
      Number.isInteger(score) &&
      score >= 1 &&
      score <= maxScore
    ) {
      scores[id] = score;
    }
  }

  return {
    scores,
    coveredRequirements: Array.isArray(source.coveredRequirements)
      ? [
          ...new Set(
            source.coveredRequirements.filter(
              (item): item is number => Number.isInteger(item) && item >= 0,
            ),
          ),
        ].slice(0, 100)
      : [],
    takeaway: readText(source.takeaway),
  };
}

/** Self-review score out of 100, or null until every area has a score. */
export function reviewScore(review: SelfReview) {
  const scores = rubric.map(({ id }) => review.scores[id]);

  if (scores.some((score) => score === undefined)) {
    return null;
  }

  const total = scores.reduce<number>((sum, score) => sum + (score ?? 0), 0);

  return Math.round((total / (rubric.length * maxScore)) * 100);
}

export function stageMinutes(share: number, totalMinutes: number) {
  return Math.max(1, Math.round(share * totalMinutes));
}

/** The stage a candidate should be in by now if they are keeping pace. */
export function stageAtTime(seconds: number, totalMinutes: number): StageId {
  let end = 0;

  for (const stage of interviewStages) {
    end += stage.share * totalMinutes * 60;

    if (seconds < end) {
      return stage.id;
    }
  }

  return interviewStages[interviewStages.length - 1].id;
}

export function formatClock(totalSeconds: number) {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const pad = (value: number) => String(value).padStart(2, "0");

  return hours > 0
    ? `${hours}:${pad(minutes)}:${pad(seconds % 60)}`
    : `${pad(minutes)}:${pad(seconds % 60)}`;
}

export function formatDuration(totalSeconds: number) {
  const minutes = Math.round(totalSeconds / 60);

  if (minutes < 1) {
    return "under 1 min";
  }

  const hours = Math.floor(minutes / 60);

  if (hours === 0) {
    return `${minutes} min`;
  }

  return minutes % 60 === 0 ? `${hours} hr` : `${hours} hr ${minutes % 60} min`;
}
