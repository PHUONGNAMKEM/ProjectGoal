import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import {
  createBrowserRouter,
  Navigate,
  RouterProvider,
  useParams,
} from "react-router-dom";
import LoginPage from './pages/login.tsx';
import RegisterPage from './pages/register.tsx';
import "./styles/global.scss"

import ErrorPage from './pages/error.tsx';
import SettingPage from './pages/setting.tsx';
import { AuthWrapper } from './components/context/auth.context.tsx';
import PrivateRoute from './pages/private.route.tsx';
import BodyPage from './components/layout/bodypage.tsx';
import GoalPage from './pages/goal.tsx';
import TaskPage from './pages/task.tsx';
import AllTasksPage from './pages/allTasks.tsx';
import SavedPage from './pages/saved.tsx';
import TemplatesPage from './pages/templates.tsx';
import Analytics from './pages/analytics.tsx';
import { ThemeProvider } from './components/context/ThemeContext.tsx';
import { LanguageProvider } from './i18n/LanguageContext.tsx';
import AppConfigProvider from './components/context/AppConfigProvider.tsx';

// A new board instance per goal, so data never leaks from one goal to another
const GoalBoardRoute = () => {
  const { idGoal } = useParams();
  return <TaskPage key={idGoal} />;
};

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    errorElement: <ErrorPage />,
    children: [
      {
        element: (
          <PrivateRoute>
            <BodyPage />
          </PrivateRoute>
        ),
        children: [
          { index: true, element: <Navigate to="/goal" replace /> },
          { path: "goal", element: <GoalPage /> },
          { path: "goal/:idGoal/tasks", element: <GoalBoardRoute /> },
          { path: "saved", element: <SavedPage /> },
          { path: "templates", element: <TemplatesPage /> },
          { path: "tasks", element: <AllTasksPage /> },
          { path: "analytics", element: <Analytics /> },
          { path: "settings", element: <SettingPage /> },
          { path: "*", element: <Navigate to="/goal" replace /> },
        ]
      }
    ]
  },
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/register",
    element: <RegisterPage />,
  },
]);

ReactDOM.createRoot(document.getElementById('root')!).render(
  <AuthWrapper>
    <ThemeProvider>
      <LanguageProvider>
        <AppConfigProvider>
          <RouterProvider router={router} />
        </AppConfigProvider>
      </LanguageProvider>
    </ThemeProvider>
  </AuthWrapper>
)
