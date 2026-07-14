import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "app/auth/auth-context";
import { MagicLinkConsumeError } from "app/auth/consume-magic-link";
import type { MagicLinkVerificationController } from "app/auth/magic-link-verification";
import MagicLinkVerificationCard, {
  type MagicLinkVerificationStatus,
} from "components/organisms/magic-link-verification-card";
import AuthLayout from "components/templates/auth-layout";

interface AuthVerifyPageProps {
  verification: MagicLinkVerificationController;
}

function AuthVerifyPage({ verification }: AuthVerifyPageProps) {
  const navigate = useNavigate();
  const { refreshSession } = useAuth();
  const startedRef = useRef(false);
  const [status, setStatus] = useState<MagicLinkVerificationStatus>(() =>
    verification.hasToken() ? "ready" : "missing",
  );

  const continueSigningIn = () => {
    if (startedRef.current || !verification.hasToken()) {
      return;
    }

    startedRef.current = true;
    setStatus("verifying");

    void verification
      .consume()
      .then(() => refreshSession())
      .then((session) => {
        if (!session) {
          throw new Error("The consumed session could not be recovered");
        }

        navigate("/dashboard", { replace: true });
      })
      .catch((error: unknown) => {
        setStatus(
          error instanceof MagicLinkConsumeError && error.failure === "rejected"
            ? "rejected"
            : "unavailable",
        );
      });
  };

  return (
    <AuthLayout>
      <MagicLinkVerificationCard
        status={status}
        onContinue={continueSigningIn}
      />
    </AuthLayout>
  );
}

export default AuthVerifyPage;
