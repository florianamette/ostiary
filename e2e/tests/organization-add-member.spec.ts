import { randomBytes } from "node:crypto";

import { selectOption } from "../support/admin";
import { createUser } from "../support/auth";
import { query } from "../support/db";
import { expect, test } from "../support/fixtures";

/*
 * "Add existing user" on an organization's page: an admin finds an account and makes it a
 * member with a role, through Better Auth (so the membership webhook goes out as for any other).
 */

test("an admin adds an existing user to an organization with a role", async ({ adminPage, api }) => {
  const person = await createUser(api, "orgadd");
  const orgId = `add-${randomBytes(4).toString("hex")}`;
  await query(`insert into organization (id, name, slug, created_at) values ($1, $2, $1, now())`, [orgId, `Add ${orgId}`]);

  await adminPage.goto(`/en/organizations/${orgId}`);
  await adminPage.getByRole("button", { name: "Add existing user" }).click();
  const dialog = adminPage.getByRole("dialog", { name: "Add existing user" });
  await dialog.getByRole("searchbox", { name: "Search users" }).fill(person.email);
  await dialog.getByRole("radio", { name: new RegExp(person.email) }).check();
  await selectOption(adminPage, dialog, "Role", "Admin");
  await dialog.getByRole("button", { name: "Add existing user" }).click();
  await expect(adminPage.getByText("Member added.")).toBeVisible();
  await expect(dialog).toBeHidden();

  const rows = await query<{ role: string }>(
    `select m.role from member m join "user" u on u.id = m.user_id where m.organization_id = $1 and u.email = $2`,
    [orgId, person.email],
  );
  expect(rows).toEqual([{ role: "admin" }]);
  await expect(adminPage.getByRole("row").filter({ hasText: person.email })).toBeVisible();

  // A member is no longer offered.
  await adminPage.getByRole("button", { name: "Add existing user" }).click();
  await dialog.getByRole("searchbox", { name: "Search users" }).fill(person.email);
  await expect(dialog.getByRole("status").filter({ hasText: /No users/i })).toBeVisible();
});
