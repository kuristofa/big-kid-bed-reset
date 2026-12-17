import { useEffect, type ComponentType } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { CoreGate } from "../components";
import { DEV_TOOLS_ENABLED } from "../config/devTools";
import { useDemoStore } from "../state/store";
import { AnchorPage } from "../pages/AnchorPage";
import { CaregiversPage } from "../pages/CaregiversPage";
import { DecisionPage } from "../pages/DecisionPage";
import { FitPage } from "../pages/FitPage";
import { PassSetupPage } from "../pages/PassSetupPage";
import { SafetyPage } from "../pages/SafetyPage";
import { StartPage } from "../pages/StartPage";
import { StopPage } from "../pages/StopPage";
import { TonightPage } from "../pages/TonightPage";
import { PlanEditPage } from "../pages/PlanEditPage";
import { ReadyCheckPage } from "../pages/ReadyCheckPage";
import { RehearsalPage } from "../pages/RehearsalPage";
import { HandoffPage } from "../pages/HandoffPage";
import { PhoneAwayPage } from "../pages/PhoneAwayPage";
import { HomePage } from "../pages/HomePage";
import { ReviewPage } from "../pages/ReviewPage";
import { ReviewExecutionPage } from "../pages/ReviewExecutionPage";
import { ReviewChangePage } from "../pages/ReviewChangePage";
import { ReviewCircumstancePage } from "../pages/ReviewCircumstancePage";
import { ReviewLatePage } from "../pages/ReviewLatePage";
import {
  PrintCaregiverCardPage,
  PrintPassPage,
  PrintPlaybookPage,
  PrintReadyCheckPage,
  PrintRehearsalPage,
} from "../pages/PrintPages";
import { NotFoundPage } from "../pages/NotFoundPage";
import { CheckoutPage } from "../pages/CheckoutPage";
import { DevEventsPage } from "../pages/DevEventsPage";
import { DevPage } from "./DevPage";
import { PlaceholderPage } from "./PlaceholderPage";
import { ROUTES } from "./routes";

/** Converted pages by path. Anything not listed still renders its Phase 2 placeholder. */
const PAGES: Record<string, ComponentType> = {
  "/fit": FitPage,
  "/start": StartPage,
  "/safety": SafetyPage,
  "/stop": StopPage,
  "/setup/anchor": AnchorPage,
  "/setup/pass": PassSetupPage,
  "/setup/caregivers": CaregiversPage,
  "/setup/decision": DecisionPage,
  "/tonight": TonightPage,
  "/plan/edit": PlanEditPage,
  "/ready-check": ReadyCheckPage,
  "/rehearsal": RehearsalPage,
  "/handoff": HandoffPage,
  "/phone-away": PhoneAwayPage,
  "/home": HomePage,
  "/review": ReviewPage,
  "/review/execution": ReviewExecutionPage,
  "/review/change": ReviewChangePage,
  "/review/circumstance": ReviewCircumstancePage,
  "/review/late": ReviewLatePage,
  "/print/playbook": PrintPlaybookPage,
  "/print/caregiver-card": PrintCaregiverCardPage,
  "/print/pass": PrintPassPage,
  "/print/ready-check": PrintReadyCheckPage,
  "/print/rehearsal": PrintRehearsalPage,
  "/checkout": CheckoutPage,
  "/dev": DevPage,
  "/dev/events": DevEventsPage,
};

/** Routes whose visit is remembered as "where you left off". */
const RESUMABLE = (p: string) =>
  p !== "/start" &&
  ROUTES.some((r) => r.path === p && r.access !== "open" && !r.devOnly) &&
  !p.startsWith("/review");

function RouteRecorder() {
  const { pathname } = useLocation();
  const core = useDemoStore((s) => s.entitlement.core);
  const setLastRoute = useDemoStore((s) => s.setLastRoute);
  useEffect(() => {
    if (core && RESUMABLE(pathname)) setLastRoute(pathname);
  }, [pathname, core, setLastRoute]);
  return null;
}

export function AppRoutes() {
  return (
    <>
      <RouteRecorder />
      <Routes>
        <Route path="/" element={<Navigate to="/start" replace />} />
        {ROUTES.filter((r) => !r.devOnly || DEV_TOOLS_ENABLED).map((r) => {
          const Page = PAGES[r.path];
          const el = Page ? <Page /> : <PlaceholderPage route={r} />;
          return (
            <Route
              key={r.path}
              path={r.path}
              element={r.access === "open" || r.devOnly ? el : <CoreGate>{el}</CoreGate>}
            />
          );
        })}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}
