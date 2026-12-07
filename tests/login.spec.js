
const { test, expect } = require('@playwright/test');

// TC01: Login with valid demo account

test('TC01 - Valid login should display inventory', async ({ page }) => {

  // Starting state: Fresh browser session

  // Step 1: Open SauceDemo
  await page.goto('/');

  // Step 2: Enter valid username
  await page.locator('[data-test="username"]')
    .fill('standard_user');

  // Step 3: Enter valid password
  await page.locator('[data-test="password"]')
    .fill('secret_sauce');

  // Step 4: Click login button
  await page.locator('[data-test="login-button"]')
    .click();

  // Expected result: Inventory page should appear
  await expect(page).toHaveURL(/inventory.html/);

  await expect(page.locator('[data-test="inventory-container"]'))
    .toBeVisible();

});
