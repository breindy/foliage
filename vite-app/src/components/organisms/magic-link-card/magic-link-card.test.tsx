import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  MagicLinkRequestError,
  type MagicLinkAccepted,
  type RequestMagicLink,
} from "app/auth/request-magic-link";
import MagicLinkCard from "./magic-link-card";

function acceptedIn15Minutes(): MagicLinkAccepted {
  return {
    status: "accepted",
    expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
  };
}

function renderCard(requestMagicLink = vi.fn<RequestMagicLink>()) {
  const user = userEvent.setup();
  render(<MagicLinkCard onRequestMagicLink={requestMagicLink} />);
  return { requestMagicLink, user };
}

describe("MagicLinkCard", () => {
  it("reveals, focuses, and preserves the optional referral code", async () => {
    const { user } = renderCard();

    const trigger = screen.getByRole("button", { name: "Referral code" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    await user.click(trigger);
    const referralInput = screen.getByLabelText("Referral code");
    const referralLabel = screen.getByText("Referral code", {
      selector: "label",
    });

    await waitFor(() => expect(referralInput).toHaveFocus());
    expect(referralLabel).toHaveClass("sr-only");
    await user.type(referralInput, "LEAF-42");
    await user.click(trigger);
    await user.click(trigger);

    expect(referralInput).toHaveValue("LEAF-42");
  });

  it("blocks an invalid email and focuses the email field", async () => {
    const { requestMagicLink, user } = renderCard();

    await user.click(screen.getByRole("button", { name: "Send secure link" }));

    const emailInput = screen.getByLabelText("Email address");
    expect(await screen.findByText("Enter your email address.")).toBeVisible();
    expect(emailInput).toHaveFocus();
    expect(requestMagicLink).not.toHaveBeenCalled();
  });

  it("reopens a collapsed referral field when its value is invalid", async () => {
    const { requestMagicLink, user } = renderCard();
    const trigger = screen.getByRole("button", { name: "Referral code" });

    await user.type(screen.getByLabelText("Email address"), "leaf@example.com");
    await user.click(trigger);
    await user.type(screen.getByLabelText("Referral code"), "not valid");
    await user.click(trigger);
    await user.click(screen.getByRole("button", { name: "Send secure link" }));

    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(
      await screen.findByText(
        "Use only letters, numbers, hyphens, and underscores.",
      ),
    ).toBeVisible();
    await waitFor(() =>
      expect(screen.getByLabelText("Referral code")).toHaveFocus(),
    );
    expect(requestMagicLink).not.toHaveBeenCalled();
  });

  it("submits a normalized email without an empty referral code", async () => {
    const requestMagicLink = vi
      .fn<RequestMagicLink>()
      .mockResolvedValue(acceptedIn15Minutes());
    const { user } = renderCard(requestMagicLink);

    await user.type(
      screen.getByLabelText("Email address"),
      "  grower@example.com  ",
    );
    await user.click(screen.getByRole("button", { name: "Send secure link" }));

    await waitFor(() =>
      expect(requestMagicLink).toHaveBeenCalledWith({
        email: "grower@example.com",
      }),
    );
    expect(
      await screen.findByRole("heading", {
        name: "Check your email",
        level: 1,
      }),
    ).toBeVisible();
  });

  it("includes a normalized referral code when supplied", async () => {
    const requestMagicLink = vi
      .fn<RequestMagicLink>()
      .mockResolvedValue(acceptedIn15Minutes());
    const { user } = renderCard(requestMagicLink);

    await user.type(screen.getByLabelText("Email address"), "leaf@example.com");
    await user.click(screen.getByRole("button", { name: "Referral code" }));
    await user.type(screen.getByLabelText("Referral code"), "  LEAF_42  ");
    await user.click(screen.getByRole("button", { name: "Send secure link" }));

    await waitFor(() =>
      expect(requestMagicLink).toHaveBeenCalledWith({
        email: "leaf@example.com",
        fundingCode: "LEAF_42",
      }),
    );
  });

  it("shows safe backend errors and allows retrying", async () => {
    const requestMagicLink = vi
      .fn<RequestMagicLink>()
      .mockRejectedValueOnce(
        new MagicLinkRequestError(
          "rate limited",
          "Too many attempts. Please wait a few minutes and try again.",
        ),
      );
    const { user } = renderCard(requestMagicLink);

    await user.type(screen.getByLabelText("Email address"), "leaf@example.com");
    await user.click(screen.getByRole("button", { name: "Send secure link" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Too many attempts. Please wait a few minutes and try again.",
    );
    expect(screen.getByLabelText("Email address")).toHaveValue(
      "leaf@example.com",
    );
  });

  it("disables the form while one request is pending", async () => {
    let resolveRequest: ((value: MagicLinkAccepted) => void) | undefined;
    const requestMagicLink = vi.fn<RequestMagicLink>(
      () =>
        new Promise((resolve) => {
          resolveRequest = resolve;
        }),
    );
    const { user } = renderCard(requestMagicLink);

    await user.type(screen.getByLabelText("Email address"), "leaf@example.com");
    const submitButton = screen.getByRole("button", {
      name: "Send secure link",
    });
    await user.click(submitButton);

    await waitFor(() => expect(submitButton).toBeDisabled());
    await user.click(submitButton);
    expect(requestMagicLink).toHaveBeenCalledTimes(1);

    resolveRequest?.(acceptedIn15Minutes());
    expect(
      await screen.findByRole("heading", {
        name: "Check your email",
        level: 1,
      }),
    ).toBeVisible();
  });

  it("centers the success content and renders a non-live countdown", async () => {
    const requestMagicLink = vi
      .fn<RequestMagicLink>()
      .mockResolvedValue(acceptedIn15Minutes());
    const { user } = renderCard(requestMagicLink);

    await user.type(screen.getByLabelText("Email address"), "leaf@example.com");
    await user.click(screen.getByRole("button", { name: "Send secure link" }));

    const heading = await screen.findByRole("heading", {
      name: "Check your email",
      level: 1,
    });
    const successCopy = screen.getByRole("status");
    const timer = screen.getByRole("timer");

    expect(
      screen.getAllByRole("heading", { name: "Check your email" }),
    ).toHaveLength(1);
    expect(heading).toHaveClass("mx-auto", "text-center");
    expect(successCopy).toHaveClass("text-center");
    expect(successCopy).toHaveTextContent(
      "If you requested more than one link, use the newest email.",
    );
    expect(successCopy.parentElement).toHaveClass(
      "items-center",
      "text-center",
    );
    expect(timer).toHaveTextContent("15:00");
    expect(timer).toHaveAttribute("aria-live", "off");
    expect(timer).toHaveClass("tabular-nums");
  });
});
