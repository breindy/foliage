import { Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { useAuth } from "app/auth/auth-context";
import {
  missingMagicLinkVerificationController,
  type MagicLinkVerificationController,
} from "app/auth/magic-link-verification";
import ProtectedRoute from "app/auth/protected-route";
import Card from "components/organisms/card";
import Navbar from "components/organisms/navbar";
import AuthVerifyPage from "components/pages/auth-verify-page";
import DashboardPage from "components/pages/dashboard-page";
import EmailAuthPage from "components/pages/email-auth-page";

function HomePage() {
  return (
    <main className="min-h-[calc(100vh-4rem)] w-full bg-neutral-100 px-4">
      <section className="mx-auto grid max-w-screen-lg pt-16 text-center xl:max-w-screen-xl">
        <Card
          title="Sign in"
          description="Buy/sell and manage your financial portfolio with ease."
        />
      </section>
    </main>
  );
}

interface AppProps {
  magicLinkVerification?: MagicLinkVerificationController;
}

function App({
  magicLinkVerification = missingMagicLinkVerificationController,
}: AppProps) {
  const navigate = useNavigate();
  const { session, signOut, status } = useAuth();

  const handleSignOut = () => {
    void signOut()
      .then(() => navigate("/sign-in", { replace: true }))
      .catch(() => undefined);
  };

  return (
    <>
      {status === "authenticated" ? (
        <Navbar
          user={{ name: session.user.email }}
          onSignOut={handleSignOut}
        />
      ) : (
        <Navbar />
      )}
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/sign-in" element={<EmailAuthPage />} />
        <Route
          path="/auth/verify"
          element={<AuthVerifyPage verification={magicLinkVerification} />}
        />
        <Route path="/login" element={<Navigate to="/sign-in" replace />} />
        <Route path="/sign-up" element={<Navigate to="/sign-in" replace />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;
