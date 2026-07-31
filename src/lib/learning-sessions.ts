import { aimakeHub } from "@/lib/aimake-hub-client";
import type { AgeGroup, Interest, Skill } from "@/lib/learning-kit";

export const LEARNING_SESSIONS_KEY = "learning_sessions_v1";
export const LOCAL_SESSIONS_KEY = "aimake_learning_sessions_v1";

export type LearningSession = {
  id: string;
  kitTitle: string;
  ageGroup: AgeGroup;
  skill: Skill;
  interest: Interest;
  score: number;
  total: number;
  completedAt: number;
  source: "curated" | "ai";
};

function isLearningSession(value: unknown): value is LearningSession {
  if (!value || typeof value !== "object") return false;
  const session = value as Partial<LearningSession>;
  return Boolean(
    typeof session.id === "string" &&
      typeof session.kitTitle === "string" &&
      typeof session.ageGroup === "string" &&
      typeof session.skill === "string" &&
      typeof session.interest === "string" &&
      typeof session.score === "number" &&
      typeof session.total === "number" &&
      typeof session.completedAt === "number" &&
      (session.source === "curated" || session.source === "ai"),
  );
}

function parseSessions(value: unknown): LearningSession[] {
  return Array.isArray(value) ? value.filter(isLearningSession).slice(0, 20) : [];
}

export async function saveLearningSession(session: LearningSession): Promise<void> {
  let localSessions: LearningSession[] = [];
  try {
    localSessions = parseSessions(JSON.parse(localStorage.getItem(LOCAL_SESSIONS_KEY) || "[]"));
    localStorage.setItem(
      LOCAL_SESSIONS_KEY,
      JSON.stringify([session, ...localSessions.filter((item) => item.id !== session.id)].slice(0, 20)),
    );
  } catch {
    // Completing a task must still work when browser storage is unavailable.
  }

  if (!aimakeHub) return;
  try {
    const shared = parseSessions(await aimakeHub.getItem(LEARNING_SESSIONS_KEY));
    await aimakeHub.setItem(
      LEARNING_SESSIONS_KEY,
      [session, ...shared.filter((item) => item.id !== session.id)].slice(0, 20),
    );
  } catch {
    // Local storage remains the fallback when the cross-domain hub is unavailable.
  }
}
