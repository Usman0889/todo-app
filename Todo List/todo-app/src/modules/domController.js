import { format, parseISO, isPast, isToday } from 'date-fns';
import * as app from './appController';

const projectListEl = document.getElementById('project-list');
const todoListEl = document.getElementById('todo-list');
const activeProjectNameEl = document.getElementById('active-project-name');

const todoDialog = document.getElementById('todo-dialog');
const todoForm = document.getElementById('todo-form');
const todoFormTitle = document.getElementById('todo-form-title');
const todoDeleteBtn = document.getElementById('todo-delete-btn');
const todoCancelBtn = document.getElementById('todo-cancel-btn');
const todoProjectSelect = document.getElementById('todo-project');

const projectDialog = document.getElementById('project-dialog');
const projectForm = document.getElementById('project-form');
const projectCancelBtn = document.getElementById('project-cancel-btn');

const newProjectBtn = document.getElementById('new-project-btn');
const newTodoBtn = document.getElementById('new-todo-btn');

// Tracks which todo is currently open in the edit dialog (null = "new" mode)
let editingContext = null; // { projectId, todoId } | null

function formatDueDate(isoDate) {
  if (!isoDate) return '';
  try {
    return format(parseISO(isoDate), 'MMM d');
  } catch (e) {
    return isoDate;
  }
}

function dueDateStatusClass(isoDate, completed) {
  if (completed || !isoDate) return '';
  try {
    const date = parseISO(isoDate);
    if (isPast(date) && !isToday(date)) return 'is-overdue';
    if (isToday(date)) return 'is-today';
    return '';
  } catch (e) {
    return '';
  }
}

/* ---------------------------- Sidebar (catalogs) --------------------------- */

function renderProjectList() {
  const projects = app.getProjects();
  const activeId = app.getActiveProjectId();

  projectListEl.innerHTML = '';

  projects.forEach((project) => {
    const item = document.createElement('div');
    item.className = 'project-tab' + (project.id === activeId ? ' active' : '');
    item.dataset.projectId = project.id;

    const label = document.createElement('button');
    label.type = 'button';
    label.className = 'project-tab-label';
    label.textContent = project.name;
    label.addEventListener('click', () => {
      app.setActiveProject(project.id);
      renderAll();
    });

    item.appendChild(label);

    if (projects.length > 1) {
      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'project-tab-remove';
      removeBtn.setAttribute('aria-label', `Delete catalog ${project.name}`);
      removeBtn.textContent = '\u00d7';
      removeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const confirmed = window.confirm(
          `Delete "${project.name}" and all of its cards?`
        );
        if (!confirmed) return;
        app.deleteProject(project.id);
        renderAll();
      });
      item.appendChild(removeBtn);
    }

    projectListEl.appendChild(item);
  });
}

/* ------------------------------- Todo cards -------------------------------- */

function renderTodoList() {
  const project = app.getActiveProject();
  todoListEl.innerHTML = '';

  if (!project) return;

  activeProjectNameEl.textContent = project.name;

  if (project.todos.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'empty-state';
    empty.textContent = 'No cards filed yet. Add one to get started.';
    todoListEl.appendChild(empty);
    return;
  }

  // Incomplete first, then by due date.
  const sorted = [...project.todos].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    return (a.dueDate || '').localeCompare(b.dueDate || '');
  });

  sorted.forEach((todo) => {
    todoListEl.appendChild(renderTodoCard(project.id, todo));
  });
}

function renderTodoCard(projectId, todo) {
  const card = document.createElement('article');
  card.className = `todo-card priority-${todo.priority}${
    todo.completed ? ' is-complete' : ''
  }`;
  card.dataset.todoId = todo.id;

  const checkbox = document.createElement('button');
  checkbox.type = 'button';
  checkbox.className = 'todo-checkbox';
  checkbox.setAttribute(
    'aria-label',
    todo.completed ? 'Mark as not done' : 'Mark as done'
  );
  checkbox.addEventListener('click', (e) => {
    e.stopPropagation();
    app.toggleComplete(projectId, todo.id);
    renderTodoList();
  });

  const body = document.createElement('div');
  body.className = 'todo-card-body';

  const title = document.createElement('p');
  title.className = 'todo-title';
  title.textContent = todo.title;

  const meta = document.createElement('div');
  meta.className = 'todo-meta';

  const stamp = document.createElement('span');
  stamp.className = `due-stamp ${dueDateStatusClass(
    todo.dueDate,
    todo.completed
  )}`;
  stamp.textContent = todo.dueDate ? formatDueDate(todo.dueDate) : 'No date';

  meta.appendChild(stamp);
  body.append(title, meta);

  const deleteBtn = document.createElement('button');
  deleteBtn.type = 'button';
  deleteBtn.className = 'todo-delete-btn';
  deleteBtn.setAttribute('aria-label', `Delete ${todo.title}`);
  deleteBtn.textContent = '\u00d7';
  deleteBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    app.deleteTodo(projectId, todo.id);
    renderTodoList();
  });

  card.append(checkbox, body, deleteBtn);

  card.addEventListener('click', () => openTodoDialog(projectId, todo.id));

  return card;
}

/* --------------------------------- Dialogs ---------------------------------- */

function populateProjectSelect(selectedId) {
  todoProjectSelect.innerHTML = '';
  app.getProjects().forEach((project) => {
    const option = document.createElement('option');
    option.value = project.id;
    option.textContent = project.name;
    if (project.id === selectedId) option.selected = true;
    todoProjectSelect.appendChild(option);
  });
}

function openTodoDialog(projectId, todoId = null) {
  const isEditing = Boolean(todoId);
  editingContext = isEditing ? { projectId, todoId } : null;

  todoFormTitle.textContent = isEditing ? 'Edit card' : 'New card';
  todoDeleteBtn.hidden = !isEditing;
  populateProjectSelect(projectId);

  if (isEditing) {
    const project = app.getProject(projectId);
    const todo = project.todos.find((t) => t.id === todoId);
    todoForm.title.value = todo.title;
    todoForm.description.value = todo.description;
    todoForm.dueDate.value = todo.dueDate || '';
    todoForm.priority.value = todo.priority;
    todoForm.notes.value = todo.notes;
  } else {
    todoForm.reset();
    todoForm.priority.value = 'medium';
  }

  todoDialog.showModal();
}

function closeTodoDialog() {
  todoDialog.close();
  todoForm.reset();
  editingContext = null;
}

function handleTodoFormSubmit(e) {
  e.preventDefault();

  const formData = {
    title: todoForm.title.value.trim(),
    description: todoForm.description.value.trim(),
    dueDate: todoForm.dueDate.value,
    priority: todoForm.priority.value,
    notes: todoForm.notes.value.trim(),
  };

  if (!formData.title) return;

  const chosenProjectId = todoProjectSelect.value;

  if (editingContext) {
    app.editTodo(editingContext.projectId, editingContext.todoId, formData);
    if (chosenProjectId !== editingContext.projectId) {
      app.moveTodo(
        editingContext.projectId,
        chosenProjectId,
        editingContext.todoId
      );
    }
  } else {
    app.addTodo(chosenProjectId, formData);
  }

  if (chosenProjectId !== app.getActiveProjectId()) {
    app.setActiveProject(chosenProjectId);
  }

  closeTodoDialog();
  renderAll();
}

function handleTodoDelete() {
  if (!editingContext) return;
  app.deleteTodo(editingContext.projectId, editingContext.todoId);
  closeTodoDialog();
  renderAll();
}

function openProjectDialog() {
  projectForm.reset();
  projectDialog.showModal();
}

function handleProjectFormSubmit(e) {
  e.preventDefault();
  const name = projectForm.name.value;
  app.addProject(name);
  projectDialog.close();
  projectForm.reset();
  renderAll();
}

/* --------------------------------- Wiring ------------------------------------ */

export function renderAll() {
  renderProjectList();
  renderTodoList();
}

export function initDom() {
  newProjectBtn.addEventListener('click', openProjectDialog);
  newTodoBtn.addEventListener('click', () =>
    openTodoDialog(app.getActiveProjectId())
  );

  todoForm.addEventListener('submit', handleTodoFormSubmit);
  todoDeleteBtn.addEventListener('click', handleTodoDelete);
  todoCancelBtn.addEventListener('click', closeTodoDialog);

  projectForm.addEventListener('submit', handleProjectFormSubmit);
  projectCancelBtn.addEventListener('click', () => {
    projectDialog.close();
    projectForm.reset();
  });

  renderAll();
}
