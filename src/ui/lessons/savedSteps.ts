const keyFor = (lessonId: string) => `petal-lab:steps:${lessonId}`;

/** How many steps of a lesson are checked off. */
export function loadDoneCount(lessonId: string): number {
  try {
    const count = Number(localStorage.getItem(keyFor(lessonId)));
    return Number.isInteger(count) && count > 0 ? count : 0;
  } catch {
    return 0;
  }
}

export function saveDoneCount(lessonId: string, count: number) {
  try {
    localStorage.setItem(keyFor(lessonId), String(count));
  } catch {
    // Storage can be full or blocked. The lesson still works without it.
  }
}
