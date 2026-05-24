---
name: frontend-react
description: Build React components, pages, state management, and UI for the Freelancer Project Tracking app. Use when creating React pages, components, routing, forms, modals, drag-drop, or frontend state.
---

# Frontend React Skill

## Conventions
- Use functional components with hooks
- Store page components in `client/src/pages/`
- Store reusable components in `client/src/components/<module>/`
- Use `context/` for global state (AuthContext, ThemeContext)
- Use `hooks/` for custom reusable hooks
- Import axios instance from `utils/axios.js`

## Styling
- Use plain CSS files (one per component/page) in `styles/`
- Use CSS variables from `styles/variables.css` for consistency
- Mobile-first responsive with breakpoints: 576px, 768px, 992px, 1200px
- Color palette: primary `#4F46E5`, secondary `#0D9488`, accent `#F59E0B`, success `#10B981`, danger `#EF4444`, dark bg `#1F2937`

## Component Patterns
- Every page gets a `<PageTitle>` with emoji
- Every form has validation + loading state + error display
- Every action triggers a toast notification
- Modals use a reusable `<Modal>` wrapper component
- Tables use a reusable `<DataTable>` with sort, search, pagination
- Cards use a reusable `<Card>` with optional header/footer

## Libraries
- `react-router-dom` v6 for routing
- `axios` for API calls
- `react-beautiful-dnd` for Kanban drag-drop
- `recharts` for charts
- `react-big-calendar` for calendar
- `react-toastify` for toasts
- `date-fns` for date formatting
- `react-modal` for modals
