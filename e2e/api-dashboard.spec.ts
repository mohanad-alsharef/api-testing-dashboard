import { test, expect } from "@playwright/test";

test.describe("API Testing Dashboard", () => {
  test("loads dashboard and shows request form", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: /API Testing/i })
    ).toBeVisible();
    await expect(page.getByRole("button", { name: /Send request/i })).toBeVisible();
  });

  test("send request shows response panel", async ({ page }) => {
    await page.goto("/");
    await page
      .getByPlaceholder("https://api.example.com/endpoint")
      .fill("https://jsonplaceholder.typicode.com/posts/1");
    await page.getByRole("button", { name: /Send request/i }).click();
    await expect(page.getByRole("heading", { name: "Response" })).toBeVisible({
      timeout: 15000,
    });
    await expect(page.getByText(/PASS|FAIL/)).toBeVisible();
  });
});
