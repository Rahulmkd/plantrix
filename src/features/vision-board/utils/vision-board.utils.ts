import { IVisionBoardProgress, IVisionGoal } from "../types/vision-board.types";

export const MIN_TARGET_YEAR = 2000;
export const MAX_TARGET_YEAR = 2100;

export function calculateGoalProgress(
  goals: Pick<IVisionGoal, "completed">[],
): IVisionBoardProgress {
  const totalGoals = goals.length;
  const completedGoals = goals.filter((goal) => goal.completed).length;
  const progressPercent =
    totalGoals === 0 ? 0 : Math.round((completedGoals / totalGoals) * 100);

  return {
    totalGoals,
    completedGoals,
    progressPercent,
  };
}

export function formatGoalNumber(index: number): string {
  return String(index + 1).padStart(2, "0");
}

export function getSuggestedTargetYears(): number[] {
  const currentYear = new Date().getFullYear();
  return [currentYear, currentYear + 1, currentYear + 2, currentYear + 4];
}

export function getProgressMessage(progress: IVisionBoardProgress): string {
  if (progress.totalGoals === 0) {
    return "Add your first goal to start tracking progress.";
  }
  if (progress.progressPercent === 100) {
    return "All goals achieved! Incredible focus.";
  }
  if (progress.progressPercent >= 75) {
    return "Almost there — finish strong.";
  }
  if (progress.progressPercent >= 50) {
    return "Halfway through — keep the momentum.";
  }
  if (progress.progressPercent > 0) {
    return "Great start — stay consistent.";
  }
  return "Check off goals as you bring your vision to life.";
}

export function getApiErrorMessage(
  err: unknown,
  fallback = "Something went wrong. Please try again.",
): string {
  if (
    err &&
    typeof err === "object" &&
    "data" in err &&
    err.data &&
    typeof err.data === "object" &&
    "message" in err.data &&
    typeof err.data.message === "string"
  ) {
    return err.data.message;
  }
  return fallback;
}
