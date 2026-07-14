import { render, screen } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { describe, expect, it } from "vitest";
import App from "./app";

function CurrentRoute() {
  const location = useLocation();
  return <output aria-label="Current route">{location.pathname}</output>;
}

function renderRoute(route: string) {
  render(
    <MemoryRouter initialEntries={[route]}>
      <App />
      <CurrentRoute />
    </MemoryRouter>,
  );
}

describe("App shell", () => {
  it.each(["/", "/sign-in", "/login", "/sign-up"])(
    "renders the sticky navbar on %s",
    (route) => {
      renderRoute(route);

      expect(
        screen.getByRole("navigation", { name: "Primary navigation" }),
      ).toHaveClass("sticky", "top-0");
    },
  );

  it("renders the unified email authentication page at /sign-in", () => {
    renderRoute("/sign-in");

    expect(
      screen.getByRole("heading", { name: "Welcome to Foliage" }),
    ).toBeVisible();
  });

  it.each(["/login", "/sign-up"])(
    "redirects %s to the canonical sign-in route",
    async (route) => {
      renderRoute(route);

      expect(await screen.findByLabelText("Current route")).toHaveTextContent(
        "/sign-in",
      );
      expect(
        screen.getByRole("heading", { name: "Welcome to Foliage" }),
      ).toBeVisible();
    },
  );
});
