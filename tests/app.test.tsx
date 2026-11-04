import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { App } from "../src/app/App";
import { STORAGE_KEY } from "../src/lib/storage";

describe("product interactions", () => {
  it("offers immediate generation, correct selectors, and polite announcements", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "College" }));
    await user.click(screen.getByRole("button", { name: "Believable" }));
    expect(screen.getByRole("button", { name: "College" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await user.click(screen.getByRole("button", { name: /Generate another/ }));
    expect(document.querySelector(".result-tags")).toHaveTextContent(
      "CollegeBelievable",
    );
    expect(document.querySelector(".sr-only")).toHaveTextContent("New excuse:");
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).history).toHaveLength(
      1,
    );
  });
  it("saves and removes a favorite with a useful empty state", async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(
      screen.getByText("Keep a good excuse up your sleeve."),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Save to favorites" }));
    expect(document.querySelectorAll(".saved-card")).toHaveLength(1);
    await user.click(screen.getByRole("button", { name: /Remove favorite:/ }));
    expect(
      screen.getByText("Keep a good excuse up your sleeve."),
    ).toBeInTheDocument();
  });
  it("persists a theme choice", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(
      screen.getByRole("button", { name: "Switch to dark theme" }),
    );
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).theme).toBe("dark");
  });
  it("confirms and clears only requested local data", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Save to favorites" }));
    await user.click(screen.getByRole("button", { name: "Manage local data" }));
    expect(screen.getByRole("dialog")).toHaveAccessibleName(
      "Your browser. Your data.",
    );
    await user.click(
      screen.getByRole("button", { name: "Clear all local data" }),
    );
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(
      screen.getByText("Keep a good excuse up your sleeve."),
    ).toBeInTheDocument();
  });
});
