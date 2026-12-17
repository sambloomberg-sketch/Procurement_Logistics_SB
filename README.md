# Procurement Logistics SB

Procurement and logistics management system.

## GitHub Copilot Setup

This repository is configured with [GitHub Copilot](https://github.com/features/copilot) customizations following the [awesome-copilot](https://github.com/github/awesome-copilot) patterns.

### Structure

```
.github/
├── copilot-instructions.md          # Project-level Copilot instructions
├── agents/
│   ├── code-reviewer.agent.md       # Code review agent
│   ├── debug.agent.md               # Debugging agent
│   ├── plan.agent.md                # Strategic planning agent
│   └── principal-engineer.agent.md  # Principal engineer guidance
├── instructions/
│   ├── code-review.instructions.md  # Code review guidelines
│   ├── python.instructions.md       # Python coding standards
│   └── security.instructions.md     # Security best practices
├── prompts/
│   ├── explain-code.prompt.md       # Explain selected code
│   ├── fix-issue.prompt.md          # Analyze and fix issues
│   └── test-gen.prompt.md           # Generate tests
└── skills/
    └── create-github-issues-feature-from-implementation-plan/
        └── SKILL.md                 # Create GitHub Issues from implementation plans
```

### Resources

| Type | Description |
|------|-------------|
| **Agents** | Specialized Copilot agents for debugging, planning, code review, and engineering guidance |
| **Instructions** | Coding standards applied automatically by file pattern (Python, security, code review) |
| **Prompts** | Reusable prompt templates for common tasks (test generation, code explanation, issue fixing) |
| **Skills** | Complex workflows with bundled assets (create GitHub Issues from implementation plans) |

### Usage

- **Agents**: Invoke from the Copilot chat agent picker (e.g., `Debug Mode Instructions`, `Plan Mode - Strategic Planning & Architecture`)
- **Instructions**: Applied automatically when editing matching files
- **Prompts**: Use from the Copilot chat prompt picker

### Customization

Add more resources from the [awesome-copilot](https://github.com/github/awesome-copilot) collection:

```
copilot plugin install <plugin-name>@awesome-copilot
```

## Procurement Tollgates Intake Tool

A best-in-class project tollgates intake and tracking tool for procurement and logistics teams.

## Features

- **Project Intake Form** — 4-step wizard for submitting new project requests (details, budget/timeline, stakeholders, business justification)
- **Tollgate Review Workflow** — 5 gates (Concept → Business Case → Planning → Execution → Closeout) with approve, reject, hold, and resubmit actions
- **Dashboard** — KPI cards, recent projects, gate distribution chart, priority breakdown, portfolio health
- **Projects List** — Searchable, filterable, sortable table with gate progress indicators
- **Project Detail View** — Full tollgate progress visualization, required documents checklist, reviewer roster, inline commenting
- **Analytics** — Gate pipeline, status distribution, type breakdown, priority matrix

## Tech Stack

- React 19 + TypeScript (Vite)
- Tailwind CSS v4
- React Hook Form
- Lucide React icons

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Tollgate Structure

| Gate | Name | Purpose |
|------|------|---------|
| Gate 0 | Concept | Initial project concept and ideation approval |
| Gate 1 | Business Case | Full business case review and approval |
| Gate 2 | Planning | Project plan approval and resource allocation |
| Gate 3 | Execution | Execution review and progress validation |
| Gate 4 | Closeout | Project closure and lessons learned |

## Docs

| Doc | When to read it |
|-----|-----------------|
| [Ultraplan Guide](docs/ruflo-ultraplan.md) | Advanced production orchestration, hierarchical planning, and scaling |
