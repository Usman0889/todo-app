# Docket — a todo catalog

A vanilla JavaScript todo list app for The Odin Project's "Todo List" project,
styled like a library card catalog: catalogs (projects) live in the left
binder, and each todo is an index card with a colored priority tab and a
stamped due date.

## Structure

```
src/
  index.js               entry point — initializes app state & the DOM
  template.html           static shell: sidebar, main area, and the two
                           <dialog> forms for adding/editing
  styles.css               all styling
  modules/
    todo.js                factory: createTodo({...}) → plain data object
    project.js              factory: createProject(name) → plain data object
    appController.js       ALL application/business logic (add, edit,
                             delete, complete, move todos & projects).
                             No DOM code lives here.
    domController.js       ALL DOM rendering & event wiring. Calls into
                             appController for state changes, never
                             mutates app state directly.
    storage.js              localStorage read/write, guarded with
                             try/catch so a missing/corrupt value never
                             crashes the app.
```

### Why factories, not classes

Todos and projects are created with factory functions that return plain
data objects — no methods attached. That's deliberate: everything in
`localStorage` is JSON, and JSON can't store functions. Keeping data
objects free of methods means there's nothing to "reattach" after loading
from storage; the objects that come back out of `JSON.parse` are already
fully usable. All behavior (adding, editing, deleting, completing) lives
in `appController.js` as functions that operate *on* the data, rather
than methods that live *on* the data.

### Persistence

`storage.js` saves the full `projects` array (and the active project id)
to `localStorage` after every mutation in `appController.js`. On load,
`appController.init()` tries to read that back; if nothing is there (or
it's corrupted), it falls back to a single default "Personal" catalog
instead of crashing.

## Local development

```bash
npm install
npm start        # webpack serve --open → http://localhost:8080
```

## Production build

```bash
npm run build     # outputs to dist/
```

## Deploying to GitHub Pages

**One-time setup:**
```bash
git branch gh-pages
```

**Every time you (re)deploy:**
```bash
git status
git checkout gh-pages && git merge main --no-edit
npx webpack
git add dist -f && git commit -m "Deployment commit"
git subtree push --prefix dist origin gh-pages
git checkout main
```

Then set the repo's Pages source branch to `gh-pages` in Settings → Pages.
