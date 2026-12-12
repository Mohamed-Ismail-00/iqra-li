// P6-17: the home page with the marked sample page, and the privacy page.
import { describe, expect, test } from "vitest";
import { screen, within } from "@testing-library/react";
import { renderApp } from "../helpers";

describe("public pages", () => {
  test("home shows the marked sample page, the three steps and the privacy link", async () => {
    renderApp("/");

    const sample = await screen.findByRole("figure", { name: "عقد إيجار شقة (مثال)" });
    expect(within(sample).getByText("خطير")).toBeTruthy();
    expect(within(sample).getAllByText("انتبه")).toHaveLength(2);
    expect(within(sample).getByText(/هتدفع إيجار 3 شهور غرامة/)).toBeTruthy();
    const steps = screen.getByRole("region", { name: "بيشتغل إزاي" });
    expect(within(steps).getAllByRole("listitem")).toHaveLength(3);
    const privacy = screen.getByRole("link", { name: "اقرا إزاي بنتعامل مع ورقك" });
    expect(privacy.getAttribute("href")).toBe("/privacy");
  });

  test("in English the sample is the English paper from the seed", async () => {
    localStorage.setItem("settings", JSON.stringify({ language: "en" }));
    renderApp("/");

    const sample = await screen.findByRole("figure", { name: "Personal loan agreement (sample)" });
    expect(within(sample).getByText("Serious")).toBeTruthy();
  });

  test("the privacy page lists what we keep, what leaves, who sees, deletion and limits", async () => {
    renderApp("/privacy");

    expect(await screen.findByRole("heading", { level: 1, name: "الخصوصية والحدود" })).toBeTruthy();
    const titles = screen.getAllByRole("heading", { level: 2 }).map((heading) => heading.textContent);
    expect(titles).toEqual([
      "بنحتفظ بإيه",
      "إيه اللي بيخرج من عندنا",
      "مين يقدر يشوف ورقك",
      "إمتى بيتمسح",
      "حدود الخدمة",
    ]);
    expect(screen.getByText("إدارة المنصة مش بتشوف محتوى ورقك، بتشوف أرقام إجمالية بس.")).toBeTruthy();
    expect(screen.queryByRole("link", { name: "افتح الإعدادات" })).toBeNull();
  });
});
