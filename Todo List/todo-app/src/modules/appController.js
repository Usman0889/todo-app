import { createTodo } from './todo';
import { createProject } from './project';
import {
  saveProjects,
  loadProjects,
  saveActiveProjectId,
  loadActiveProjectId,
} from './storage';

const DEFAULT_PROJECT_NAME = 'Personal';

let projects = [];
let activeProjectId = null;

function persist() {
  saveProjects(projects);
  saveActiveProjectId(activeProjectId);
}

/** Loads saved state from localStorage, or seeds a default project. */
export function init() {
  const saved = loadProjects();

  if (saved && saved.length > 0) {
    projects = saved;
  } else {
    projects = [createProject(DEFAULT_PROJECT_NAME)];
  }

  const savedActiveId = loadActiveProjectId();
  const activeStillExists = projects.some((p) => p.id === savedActiveId);
  activeProjectId = activeStillExists ? savedActiveId : projects[0].id;

  persist();
}

export function getProjects() {
  return projects;
}

export function getActiveProjectId() {
  return activeProjectId;
}

export function getProject(projectId) {
  return projects.find((p) => p.id === projectId) || null;
}

export function getActiveProject() {
  return getProject(activeProjectId);
}

export function setActiveProject(projectId) {
  if (!getProject(projectId)) return;
  activeProjectId = projectId;
  persist();
}

export function addProject(name) {
  const trimmed = name.trim();
  if (!trimmed) return null;
  const project = createProject(trimmed);
  projects.push(project);
  activeProjectId = project.id;
  persist();
  return project;
}

export function deleteProject(projectId) {
  if (projects.length <= 1) return; // always keep at least one catalog
  projects = projects.filter((p) => p.id !== projectId);
  if (activeProjectId === projectId) {
    activeProjectId = projects[0].id;
  }
  persist();
}

export function addTodo(projectId, todoData) {
  const project = getProject(projectId);
  if (!project) return null;
  const todo = createTodo(todoData);
  project.todos.push(todo);
  persist();
  return todo;
}

export function editTodo(projectId, todoId, updates) {
  const project = getProject(projectId);
  if (!project) return;
  const todo = project.todos.find((t) => t.id === todoId);
  if (!todo) return;
  Object.assign(todo, updates);
  persist();
}

export function deleteTodo(projectId, todoId) {
  const project = getProject(projectId);
  if (!project) return;
  project.todos = project.todos.filter((t) => t.id !== todoId);
  persist();
}

export function toggleComplete(projectId, todoId) {
  const project = getProject(projectId);
  if (!project) return;
  const todo = project.todos.find((t) => t.id === todoId);
  if (!todo) return;
  todo.completed = !todo.completed;
  persist();
}

/** Moves a todo to a different catalog (used by the edit form). */
export function moveTodo(fromProjectId, toProjectId, todoId) {
  if (fromProjectId === toProjectId) return;
  const fromProject = getProject(fromProjectId);
  const toProject = getProject(toProjectId);
  if (!fromProject || !toProject) return;
  const index = fromProject.todos.findIndex((t) => t.id === todoId);
  if (index === -1) return;
  const [todo] = fromProject.todos.splice(index, 1);
  toProject.todos.push(todo);
  persist();
}
