import { requestMagicLink } from "app/auth/request-magic-link";
import MagicLinkCard from "components/organisms/magic-link-card";
import AuthLayout from "components/templates/auth-layout";

function EmailAuthPage() {
  return (
    <AuthLayout>
      <MagicLinkCard onRequestMagicLink={requestMagicLink} />
    </AuthLayout>
  );
}

export default EmailAuthPage;
