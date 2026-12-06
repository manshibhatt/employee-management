# PeopleOS frontend

React + Vite frontend for the Spring Boot employee management API in this repository.

## Run locally

1. Start the backend from the project root: `./mvnw spring-boot:run` (it listens on port 8080).
2. In another terminal, run `cd frontend && npm install && npm run dev`.
3. Open the local URL printed by Vite, usually `http://localhost:5173`.

The Vite dev server proxies `/api` requests to `http://localhost:8080`. Sign in with an existing backend account, or choose **Create an account** on the sign-in screen to register and sign in. Employee and department API routes require a JWT, which the app keeps in browser local storage for the session.

The employee form uses the backend's `EmployeeDTO` fields: `firstName`, `lastName`, `email`, `salary`, and `departmentId`. Department choices come from `GET /api/departments`.

## Project structure

```
src/
├── main.jsx                 # Entry point: mounts <App /> and loads global styles
├── App.jsx                  # Auth gate: shows LoginPage or Dashboard
├── api/                     # Backend calls, one module per resource
│   ├── client.js            # fetch wrapper (base URL, JWT header, error handling)
│   ├── auth.js  employees.js  departments.js  leaves.js  attendance.js
├── pages/                   # Screens
│   ├── Dashboard.jsx        # Signed-in shell: data loading, actions, view switching
│   ├── LoginPage.jsx
│   ├── people/  departments/  accounts/  employee/  attendance/  leaves/
├── components/
│   ├── layout/              # Sidebar, Topbar, PageHeading, PageFooter, BrandLogo
│   ├── modals/              # Modal shell, EmployeeModal, DepartmentModal
│   ├── leaves/              # LeaveRequestList (shared by leave and employee pages)
│   └── ui/                  # Small reusable pieces: ErrorBanner, Toast, SortHead, …
├── hooks/                   # useTheme, useToast
├── constants/               # Role and view names
├── utils/                   # Formatting helpers
└── styles/                  # CSS split by area; index.css imports them in order
```

Run `npm run format` to format the code with Prettier.
