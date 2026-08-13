function makeId() {
  return (
    Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
  );
}

/**
 * Factory function that creates a plain project data object.
 * A project just holds a name and an array of todo objects.
 */
export function createProject(name) {
  return {
    id: makeId(),
    name,
    todos: [],
  };
}
