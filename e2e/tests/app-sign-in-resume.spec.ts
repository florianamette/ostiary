import { createUser, enableTotp } from "../support/auth";
import { expect, test } from "../support/fixtures";
import { authorizeUrl, createClient, interceptCallback, pkce } from "../support/oauth";
import { freshTotp } from "../support/totp";

/*
 * Sign-in steps that leave the login page an app sent the person to keep that app's
 * authorization request, as the login page itself does (#110): the two-factor step, and SSO,
 * whose identity provider round trip the signed request does not survive.
 */

const RESUME_PATH = /^\/api\/auth\/oauth2\/authorize\?/;

/** The app and request an app context token names (each page mints its own, with a new expiry). */
function appOf(url: URL): { c: string; q: string } | null {
  const token = url.searchParams.get("app");
  if (!token) return null;
  const { c, q } = JSON.parse(Buffer.from(token.split(".")[0]!, "base64url").toString()) as { c: string; q: string };
  return { c, q };
}

test("the two-factor step during an app's sign-in goes on to the app", async ({ adminApi, api, page }) => {
  const client = await createClient(adminApi, { scope: "openid email" });
  const user = await createUser(api, "2fa-app");
  const secret = await enableTotp(api, user.password);

  const callback = await interceptCallback(page);
  await page.goto(authorizeUrl(client, { scope: "openid email", challenge: pkce().challenge }));
  await page.waitForURL(/\/login/);
  await page.getByRole("textbox", { name: "Email or username" }).fill(user.email);
  await page.getByRole("textbox", { name: "Password" }).fill(user.password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();

  await page.waitForURL(/\/two-factor/);
  // The step knows where the app's sign-in resumes, whether or not the server redirects itself.
  expect(new URL(page.url()).searchParams.get("callbackURL")).toMatch(RESUME_PATH);
  await page.getByRole("main").locator("#two-factor-code").fill(await freshTotp(secret));
  await page.getByRole("button", { name: "Verify" }).click();

  await expect(page).toHaveURL(/\/consent/, { timeout: 15_000 });
  await page.getByRole("button", { name: "Allow" }).click();
  expect((await callback()).searchParams.get("code")).toBeTruthy();
});

test("SSO during an app's sign-in comes back to the app", async ({ adminApi, page }) => {
  const client = await createClient(adminApi, { scope: "openid email" });
  await page.goto(authorizeUrl(client, { scope: "openid email", challenge: pkce().challenge }));
  await page.waitForURL(/\/login/);

  await page.getByRole("link", { name: "Sign in with SSO" }).click();
  await page.waitForURL(/\/sso\?/);
  const ssoUrl = new URL(page.url());
  const app = appOf(ssoUrl);
  expect(app?.c).toBe(client.client_id);
  expect(ssoUrl.searchParams.get("callbackURL")).toMatch(RESUME_PATH);

  // Back to the login page: still the app's.
  const back = new URL(
    (await page.getByRole("link", { name: "Back to login" }).getAttribute("href")) ?? "",
    page.url(),
  );
  expect(appOf(back)).toEqual(app);

  // The identity provider's answer comes back to the path that resumes the app's request,
  // and a refused one back to this page with the app context.
  const request = page.waitForRequest((r) => r.url().endsWith("/api/auth/sign-in/sso") && r.method() === "POST");
  await page.getByRole("textbox", { name: "Work email" }).fill("someone@sso-app.e2e.test");
  await page.getByRole("button", { name: "Continue" }).click();
  const body = (await request).postDataJSON() as { callbackURL: string; errorCallbackURL: string };
  expect(body.callbackURL).toMatch(RESUME_PATH);
  const retry = new URL(body.errorCallbackURL, page.url());
  expect(retry.pathname).toBe("/en/sso");
  expect(appOf(retry)).toEqual(app);
});
