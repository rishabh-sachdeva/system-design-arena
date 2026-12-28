import {
  ProblemDifficulty,
  ProblemTopic,
} from "@/generated/prisma/client";

export const difficultyOptions = [
  { value: "ALL", label: "All" },
  { value: ProblemDifficulty.EASY, label: "Easy" },
  { value: ProblemDifficulty.MEDIUM, label: "Medium" },
  { value: ProblemDifficulty.HARD, label: "Hard" },
] as const;

export const topicOptions = [
  { value: "ALL", label: "All topics" },
  { value: ProblemTopic.GENERAL, label: "General" },
  { value: ProblemTopic.DATA_STORAGE, label: "Data storage" },
  { value: ProblemTopic.REAL_TIME, label: "Real-time" },
  { value: ProblemTopic.MEDIA, label: "Media" },
  { value: ProblemTopic.SOCIAL, label: "Social" },
  { value: ProblemTopic.SEARCH, label: "Search" },
  { value: ProblemTopic.INFRASTRUCTURE, label: "Infrastructure" },
] as const;

export function parseDifficulty(value?: string) {
  return Object.values(ProblemDifficulty).find(
    (difficulty) => difficulty === value,
  );
}

/** Every title starts with "Design", which only adds noise in a list. */
export function shortTitle(title: string) {
  return title.replace(/^Design (an? )?/, "");
}
