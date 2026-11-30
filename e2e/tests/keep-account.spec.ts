import { expect, test } from "../support/fixtures";

/*
 * The inactive account email's "Keep my account" page. Getting a real link needs the daily cron
 * and months of inactivity (packages/core inactive-accounts.test.ts covers that); here, the page
 * itself: without a valid link it offers no button, only the way to sign in.
 */
test("a missing or unknown link offers sign-in only", async ({ page }) => {
  for (const url of ["/en/keep-account", `/en/keep-account?token=${"a".repeat(43)}`]) {
    await page.goto(url);
    const main = page.getByRole("main");
    await expect(main.getByText("Keep your account", { exact: true })).toBeVisible();
    await expect(main.getByRole("alert")).toContainText("This link has expired or was already used");
    await expect(main.getByRole("button", { name: "Keep my account" })).toHaveCount(0);
    await expect(main.getByRole("link", { name: "Go to sign-in" })).toBeVisible();
  }
});
