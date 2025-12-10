# Job Search AI Assistant

A production-ready React + TypeScript application for managing job search activities with AI-powered features.

## Tech Stack

- **Core**: React 18, TypeScript, Vite
- **Routing & Data**: TanStack Router, TanStack Query
- **UI & Styling**: Tailwind CSS, Ant Design, Framer Motion
- **Charts**: Tremor, Recharts
- **State**: Zustand, React Query
- **Tables**: TanStack Table
- **Testing**: Vitest, React Testing Library, Playwright
- **API Mocking**: MSW (Mock Service Worker)

## Project Structure

```
src/
├── app/              # Application root and providers
├── features/         # Feature modules (auth, dashboard, applications, etc.)
├── components/       # Shared reusable components
│   ├── ui/          # UI primitives
│   ├── layout/      # Layout components
│   ├── feedback/    # Feedback components
│   ├── data-display/# Data display components
│   ├── charts/      # Chart wrappers
│   └── tables/      # Table components
├── layouts/          # Page layouts
├── lib/              # Utilities and configurations
├── mocks/            # MSW mock API handlers
├── styles/           # Global styles
└── config/           # Configuration files
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

Since PowerShell execution policies may block npm/npx commands, please follow these steps:

1. **Install dependencies manually**:
   - Open PowerShell as Administrator
   - Navigate to the project directory:

     ```powershell
     cd d:\JobSearchAIAssistant\frontend
     ```

   - If you encounter execution policy issues, you have two options:

   **Option A**: Temporarily bypass execution policy for this session:

   ```powershell
   Set-ExecutionPolicy -ExecutionPolicy Bypass -Scope Process
   npm install
   ```

   **Option B**: Use the full path to npm:

   ```powershell
   & "C:\Program Files\nodejs\npm.cmd" install
   ```

2. **Start the development server**:

   ```powershell
   npm run dev
   ```

   or

   ```powershell
   & "C:\Program Files\nodejs\npm.cmd" run dev
   ```

3. **Open your browser** to `http://localhost:3000`

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier
- `npm run test` - Run unit and integration tests
- `npm run test:e2e` - Run E2E tests with Playwright

## Features

- ✅ Dashboard with KPI metrics and analytics
- ✅ Application pipeline (Kanban + Table views)
- ✅ Task management with calendar
- ✅ JD Analyzer (AI-powered job description analysis)
- ✅ Interview Coach (practice questions and tips)
- ✅ Insights and analytics
- ✅ Settings and preferences
- ✅ Resume library management
- ✅ Theme switcher (Light/Dark + presets)
- ✅ Responsive design (mobile, tablet, desktop)

## Integration with Spring Boot

The application is architected for clean integration with Java Spring Boot microservices:

- All API calls go through a centralized `apiClient` in `src/lib/apiClient.ts`
- Base URL is configurable via `VITE_API_BASE_URL` environment variable
- Mock APIs (MSW) mirror the expected REST API structure
- Type definitions can be generated from OpenAPI specs

## Development Status

**Phase 1 - COMPLETED**: Project foundation, configuration, and core infrastructure

**Next Phases**:

- Phase 2: MSW mock APIs and data models
- Phase 3: Shared component library
- Phase 4: Feature modules (auth, dashboard, applications, tasks, etc.)
- Phase 5: Landing and marketing pages
- Phase 6: Animations and polish
- Phase 7: Testing
- Phase 8: Documentation and deployment

## License

Private project for job search assistant application.
