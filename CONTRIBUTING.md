# Contributing to Loka

Thank you for your interest in contributing to Loka! To keep our codebase clean, understandable, and easy to maintain, we ask all contributors to follow these strict guidelines.

## 1. Commit Messages (Strictly Enforced)
We follow **Conventional Commits** for this repository. This allows anyone to quickly scan the git history and understand what happened, why it happened, and what area of the code it affected.

Format:
`<type>[optional scope]: <description>`

### Types of Commits
- `feat:` A new feature or capability.
- `fix:` A bug fix.
- `docs:` Documentation changes only (e.g., updating `README.md`).
- `style:` Changes that do not affect the meaning of the code (white-space, formatting, missing semi-colons, etc).
- `refactor:` A code change that neither fixes a bug nor adds a feature.
- `perf:` A code change that improves performance.
- `test:` Adding missing tests or correcting existing tests.
- `chore:` Changes to the build process, auxiliary tools, scripts, or project organization.

**Examples:**
- `feat(frontend): add language toggle to home screen`
- `fix(backend): catch Ollama timeout exception in editing agent`
- `chore: move standalone tests to scripts directory`
- `docs: update CONTRIBUTING.md with commit rules`

## 2. File Naming Conventions
- **Frontend Components**: Must be in `PascalCase.jsx` (e.g., `PostCard.jsx`, `ScreenWrapper.jsx`).
- **Frontend Helpers/Services**: Must be in `camelCase.js` (e.g., `alertService.js`).
- **Backend Modules**: Must be in `snake_case.py` (e.g., `web_search.py`).

## 3. Pull Request Process
1. Fork the repository and create your branch from `main`.
2. Name your branch appropriately: `feature/your-feature-name` or `bugfix/issue-description`.
3. If you add code that should be tested, add tests.
4. Ensure the test suite passes (if applicable).
5. Ensure your code follows the existing style conventions.
6. Open a PR with a clear title and description of your changes.

By keeping our commits and structure clean, Loka can easily scale to support thousands of hyper-local zones!
