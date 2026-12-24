#!/usr/bin/env bash
# Works through PRD.md one task at a time, each with a fresh context.
# Usage, inside the dev container: scripts/overnight.sh [max iterations]
set -euo pipefail

MAX_ITERS="${1:-20}"
BRANCH="$(git rev-parse --abbrev-ref HEAD)"

if [ "${PETALLAB_SANDBOX:-}" != "1" ]; then
  echo "Refusing to run outside the dev container, because this skips every permission prompt."
  exit 1
fi

if [ "$BRANCH" = "main" ] || [ "$BRANCH" = "master" ]; then
  echo "Refusing to run overnight loop on $BRANCH. Checkout a feature branch first."
  exit 1
fi

PROMPT=$(cat <<'PROMPT_END'
Read PRD.md and progress.md. Pick the FIRST unchecked (- [ ]) task in PRD.md.

Rules:
1. Implement only that single task with clean, minimal changes.
2. Run `npm run check` and `npm run e2e`. Do NOT check off the task if any check fails.
3. If checks fail, fix and retry up to 3 times. If still blocked, revert broken edits, append the exact error to ## Blockers in progress.md, and stop this iteration without committing.
4. On pass, mark the task [x] in PRD.md, append a concise 2-line entry to ## Log in progress.md, and commit with a clear message. Do not add Co-Authored-By or "Generated with" lines.
5. Never touch .env files, credentials, or destructive system commands. Never ask questions; document assumptions in progress.md.
6. If every task in PRD.md is already [x] and all checks pass, output exactly: ALL_TASKS_DONE
PROMPT_END
)

for i in $(seq 1 "$MAX_ITERS"); do
  echo "=== Iteration $i / $MAX_ITERS ==="
  BEFORE="$(git rev-parse HEAD)"

  if ! OUT=$(claude -p "$PROMPT" --permission-mode bypassPermissions --output-format text 2>&1 | tee -a overnight.log); then
    echo "Claude stopped with an error (a usage limit, or not signed in). The end of overnight.log says which:"
    tail -n 5 overnight.log
    exit 1
  fi

  if grep -qx "ALL_TASKS_DONE" <<<"$OUT"; then
    echo "All PRD tasks complete."
    git push -u origin "$BRANCH" || true
    exit 0
  fi

  if [ "$(git rev-parse HEAD)" = "$BEFORE" ]; then
    echo "Iteration $i committed nothing, so the next one would hit the same task. See ## Blockers in progress.md."
    exit 1
  fi

  git push -u origin "$BRANCH" || echo "Not pushed. The commits are safe in your folder, so push them from your own machine."
done

echo "Reached MAX_ITERS ($MAX_ITERS). Check progress.md and overnight.log."
