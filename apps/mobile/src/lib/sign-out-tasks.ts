/**
 * Work that must run while the session still exists, right before sign-out
 * ends it (unregistering this phone's push token). Each task gets 4 seconds;
 * a slow or failing task never blocks signing out.
 */
type Task = () => Promise<unknown>;

const tasks = new Set<Task>();
const TASK_TIMEOUT_MS = 4_000;

export function registerSignOutTask(task: Task) {
  tasks.add(task);
  return () => {
    tasks.delete(task);
  };
}

export async function runSignOutTasks() {
  await Promise.all(
    [...tasks].map((task) =>
      Promise.race([task().catch(() => undefined), new Promise((resolve) => setTimeout(resolve, TASK_TIMEOUT_MS))]),
    ),
  );
}
