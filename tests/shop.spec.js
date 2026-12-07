
const { test, expect } = require('@playwright/test');

// ======================================
// COMMON HELPER FUNCTIONS
// ======================================

// Login with a demo account
async function login(page, username = 'standard_user', password = 'secret_sauce') {
  await page.goto('/');

  await page.locator('[data-test="username"]').fill(username);
  await page.locator('[data-test="password"]').fill(password);
  await page.locator('[data-test="login-button"]').click();
}

// Add a product by its name
async function addProduct(page, productName) {
  const product = page.locator('[data-test="inventory-item"]')
    .filter({ hasText: productName });

  await product.locator('button').click();
}

// Open shopping cart
async function openCart(page) {
  await page.locator('[data-test="shopping-cart-link"]').click();
}

// Fill customer information
async function fillCustomerDetails(page) {
  await page.locator('[data-test="firstName"]').fill('John');
  await page.locator('[data-test="lastName"]').fill('Smith');
  await page.locator('[data-test="postalCode"]').fill('75000');
}

// Start checkout from cart
async function startCheckout(page) {
  await openCart(page);
  await page.locator('[data-test="checkout"]').click();
}

// Get numeric price from text
function getPrice(text) {
  return Number(text.replace(/[^0-9.]/g, ''));
}

// ======================================
// TC02 - Invalid Password Login
// ======================================

test('TC02 - Invalid password should show error', async ({ page }) => {

  await page.goto('/');

  await page.locator('[data-test="username"]').fill('standard_user');

  await page.locator('[data-test="password"]').fill('wrong_password');

  await page.locator('[data-test="login-button"]').click();

  await expect(page.locator('[data-test="error"]'))
    .toContainText('Username and password do not match');

  await expect(page.locator('[data-test="login-button"]'))
    .toBeVisible();
});

// ======================================
// TC03 - Add Product to Cart
// ======================================

test('TC03 - Add named product to cart', async ({ page }) => {

  await login(page);

  await addProduct(page, 'Sauce Labs Backpack');

  await openCart(page);

  const product = page.locator('[data-test="inventory-item"]')
    .filter({ hasText: 'Sauce Labs Backpack' });

  await expect(product).toBeVisible();

  await expect(product.locator('[data-test="item-quantity"]'))
    .toHaveText('1');
});

// ======================================
// TC04 - Remove Product from Cart
// ======================================

test('TC04 - Remove product from cart', async ({ page }) => {

  await login(page);

  await addProduct(page, 'Sauce Labs Backpack');

  await openCart(page);

  const product = page.locator('[data-test="inventory-item"]')
    .filter({ hasText: 'Sauce Labs Backpack' });

  await product.locator('button').click();

  await expect(page.locator('[data-test="inventory-item"]'))
    .toHaveCount(0);

  await expect(page.locator('[data-test="shopping-cart-badge"]'))
    .toHaveCount(0);
});

// ======================================
// TC05 - Checkout Validation
// ======================================

test('TC05 - Checkout should require first name', async ({ page }) => {

  await login(page);

  await addProduct(page, 'Sauce Labs Backpack');

  await startCheckout(page);

  // Leave first name empty
  await page.locator('[data-test="lastName"]').fill('Smith');

  await page.locator('[data-test="postalCode"]').fill('75000');

  await page.locator('[data-test="continue"]').click();

  await expect(page.locator('[data-test="error"]'))
    .toContainText('First Name is required');

  await expect(page).toHaveURL(/checkout-step-one.html/);
});

// ======================================
// TC06 - Successful Checkout
// ======================================

test('TC06 - Complete checkout successfully', async ({ page }) => {

  await login(page);

  await addProduct(page, 'Sauce Labs Backpack');

  await startCheckout(page);

  await fillCustomerDetails(page);

  await page.locator('[data-test="continue"]').click();

  await expect(page).toHaveURL(/checkout-step-two.html/);

  await page.locator('[data-test="finish"]').click();

  await expect(page.locator('[data-test="complete-header"]'))
    .toHaveText('Thank you for your order!');
});

// ======================================
// TC07 - Locked Out User
// ======================================

test('TC07 - Locked account should not login', async ({ page }) => {

  await login(page, 'locked_out_user');

  await expect(page.locator('[data-test="error"]'))
    .toContainText('locked out');

  await expect(page.locator('[data-test="login-button"]'))
    .toBeVisible();
});

// ======================================
// TC08 - Logout
// ======================================

test('TC08 - User should logout successfully', async ({ page }) => {

  await login(page);

  await page.locator('#react-burger-menu-btn').click();

  await page.locator('#logout_sidebar_link').click();

  await expect(page.locator('[data-test="login-button"]'))
    .toBeVisible();

  await expect(page.locator('[data-test="username"]'))
    .toBeVisible();
});

// ======================================
// TC09 - Product Details
// ======================================


test('TC09 - Product details should match inventory', async ({ page }) => {

  await login(page);

  const productName = 'Sauce Labs Backpack';

  const product = page.locator('[data-test="inventory-item"]')
    .filter({ hasText: productName });

  const inventoryName = await product
    .locator('[data-test="inventory-item-name"]')
    .innerText();

  const inventoryPrice = await product
    .locator('[data-test="inventory-item-price"]')
    .innerText();

  // Open product details
  await product.locator('[data-test="inventory-item-name"]').click();

  // Verify product detail page
  await expect(page).toHaveURL(/inventory-item.html/);

  await expect(page.locator('[data-test="inventory-item-name"]'))
    .toHaveText(inventoryName);

  await expect(page.locator('[data-test="inventory-item-price"]'))
    .toHaveText(inventoryPrice);

});


// ======================================
// TC10 - Sort Price Low to High
// ======================================

test('TC10 - Sort products by price low to high', async ({ page }) => {

  await login(page);

  await page.locator('[data-test="product-sort-container"]')
    .selectOption('lohi');

  const prices = await page.locator('[data-test="inventory-item-price"]')
    .allInnerTexts();

  const numericPrices = prices.map(getPrice);

  const sortedPrices = [...numericPrices].sort((a, b) => a - b);

  expect(numericPrices).toEqual(sortedPrices);

  expect(prices.length).toBeGreaterThan(0);
});

// ======================================
// TC11 - Sort Name Z to A
// ======================================

test('TC11 - Sort products by name Z to A', async ({ page }) => {

  await login(page);

  await page.locator('[data-test="product-sort-container"]')
    .selectOption('za');

  const names = await page.locator('[data-test="inventory-item-name"]')
    .allInnerTexts();

  const sortedNames = [...names].sort((a, b) =>
    b.localeCompare(a)
  );

  expect(names).toEqual(sortedNames);

  expect(names.length).toBeGreaterThan(0);
});

// ======================================
// TC12 - Add Two Products
// ======================================

test('TC12 - Cart should contain two products', async ({ page }) => {

  await login(page);

  await addProduct(page, 'Sauce Labs Backpack');

  await addProduct(page, 'Sauce Labs Bike Light');

  await expect(page.locator('[data-test="shopping-cart-badge"]'))
    .toHaveText('2');

  await openCart(page);

  await expect(page.locator('[data-test="inventory-item"]'))
    .toHaveCount(2);

  await expect(page.locator('[data-test="inventory-item-name"]')
    .filter({ hasText: 'Sauce Labs Backpack' }))
    .toBeVisible();

  await expect(page.locator('[data-test="inventory-item-name"]')
    .filter({ hasText: 'Sauce Labs Bike Light' }))
    .toBeVisible();
});

// ======================================
// TC13 - Continue Shopping
// ======================================

test('TC13 - Continue shopping should preserve cart', async ({ page }) => {

  await login(page);

  await addProduct(page, 'Sauce Labs Backpack');

  await openCart(page);

  await page.locator('[data-test="continue-shopping"]').click();

  await expect(page).toHaveURL(/inventory.html/);

  await expect(page.locator('[data-test="shopping-cart-badge"]'))
    .toHaveText('1');

  const product = page.locator('[data-test="inventory-item"]')
    .filter({ hasText: 'Sauce Labs Backpack' });

  await expect(product).toBeVisible();
});

// ======================================
// TC14 - Checkout Price Calculation
// ======================================

test('TC14 - Checkout subtotal and total calculation', async ({ page }) => {

  await login(page);

  await addProduct(page, 'Sauce Labs Backpack');

  await addProduct(page, 'Sauce Labs Bike Light');

  await startCheckout(page);

  await fillCustomerDetails(page);

  await page.locator('[data-test="continue"]').click();

  const prices = await page.locator('[data-test="inventory-item-price"]')
    .allInnerTexts();

  const expectedSubtotal = prices
    .map(getPrice)
    .reduce((sum, price) => sum + price, 0);

  const subtotalText = await page.locator('[data-test="subtotal-label"]').innerText();

  const taxText = await page.locator('[data-test="tax-label"]').innerText();

  const totalText = await page.locator('[data-test="total-label"]').innerText();

  const subtotal = getPrice(subtotalText);
  const tax = getPrice(taxText);
  const total = getPrice(totalText);

  expect(subtotal).toBeCloseTo(expectedSubtotal, 2);

  expect(total).toBeCloseTo(subtotal + tax, 2);

  expect(prices.length).toBe(2);
});

// ======================================
// TC15 - Cancel Checkout
// ======================================

test('TC15 - Cancel checkout should return to cart', async ({ page }) => {

  await login(page);

  await addProduct(page, 'Sauce Labs Backpack');

  await startCheckout(page);

  await fillCustomerDetails(page);

  await page.locator('[data-test="cancel"]').click();

  await expect(page).toHaveURL(/cart.html/);

  const product = page.locator('[data-test="inventory-item"]')
    .filter({ hasText: 'Sauce Labs Backpack' });

  await expect(product).toBeVisible();

  await expect(product.locator('[data-test="item-quantity"]'))
    .toHaveText('1');
});
