import { Navigate, Route, Routes } from "react-router-dom";
import Card from "components/organisms/card";
import Navbar from "components/organisms/navbar";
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

function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/sign-in" element={<EmailAuthPage />} />
        <Route path="/login" element={<Navigate to="/sign-in" replace />} />
        <Route path="/sign-up" element={<Navigate to="/sign-in" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;
