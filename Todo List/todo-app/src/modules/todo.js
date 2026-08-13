function makeId() {
  return (
    Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
  );
}

/**
 * Factory function that creates a plain todo data object.
 * Kept as plain data (no methods attached) so it can be freely
 * JSON.stringify'd / JSON.parse'd for localStorage without losing behavior.
 */
export function createTodo({
  title,
  description = '',
  dueDate,
  priority = 'medium',
  notes = '',
}) {
  return {
    id: makeId(),
    title,
    description,
    dueDate, // stored as an ISO date string, e.g. "2026-08-20"
    priority, // 'low' | 'medium' | 'high'
    notes,
    completed: false,
  };
}
