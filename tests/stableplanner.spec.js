const { test, expect } = require('@playwright/test');

// Check that the login page loads
test('Login page loads successfully', async ({ page }) => {
    await page.goto('http://127.0.0.1:3000/login');

    await expect(page.locator('input[name="email"]')).toBeVisible();
    await expect(page.locator('input[name="password"]')).toBeVisible();
});

// Check that incorrect login details are rejected
test('Invalid login is rejected', async ({ page }) => {
    await page.goto('http://127.0.0.1:3000/login');

    await page.fill('input[name="email"]', 'fake@example.com');
    await page.fill('input[name="password"]', 'WrongPassword123');

    await page.click('button[type="submit"]');

    await expect(page.getByText('Invalid email or password.')).toBeVisible();
});

// Check that logged-out users cannot access the dashboard
test('Unauthorised dashboard access is blocked', async ({ page }) => {
    await page.goto('http://127.0.0.1:3000/dashboard');

    await expect(page).toHaveURL('http://127.0.0.1:3000/login');
});

// Check that a valid user can log in
test('Successful rider login', async ({ page }) => {
    await page.goto('http://127.0.0.1:3000/login');

    await page.fill('input[name="email"]', process.env.TEST_EMAIL);
    await page.fill('input[name="password"]', process.env.TEST_PASSWORD);

    await page.click('button[type="submit"]');

    await expect(page).toHaveURL('http://127.0.0.1:3000/dashboard');
});

// Check that a rider can add, edit and delete a riding session
test('Manage riding sessions', async ({ page }) => {

    // Log in
    await page.goto('http://127.0.0.1:3000/login');

    await page.fill('input[name="email"]', process.env.TEST_EMAIL);
    await page.fill('input[name="password"]', process.env.TEST_PASSWORD);
    await page.click('button[type="submit"]');

    await expect(page).toHaveURL('http://127.0.0.1:3000/dashboard');

    const horseName = 'Test Horse ' + Date.now();
    const updatedName = horseName + ' Updated';

    // Add a riding session
    await page.getByRole('link', { name: '+ Add Riding Session' }).click();

    await page.fill('#horse_name', horseName);
    await page.selectOption('#activity', { label: 'Show Jumping' });
    await page.fill('#date', '2026-12-10');
    await page.fill('#time', '14:00');
    await page.fill('#notes', 'Automated test session');

    await page.getByRole('button', { name: 'Save Session' }).click();

    await expect(page.getByText(horseName, { exact: true })).toBeVisible();

    // Edit the riding session
    const sessionRow = page.getByRole('row').filter({ hasText: horseName });

    await sessionRow.getByRole('link', { name: 'Edit' }).click();

    await page.fill('#horse_name', updatedName);

    await page.getByRole('button', { name: 'Update Session' }).click();

    await expect(page.getByText(updatedName, { exact: true })).toBeVisible();

    // Delete the riding session
    const updatedRow = page.getByRole('row').filter({ hasText: updatedName });

    await updatedRow.getByRole('button', { name: 'Delete', exact: true }).click();

    await expect(page.getByText(updatedName, { exact: true })).toHaveCount(0);
});

// Check that SQL injection cannot bypass login
test('SQL injection is prevented', async ({ page }) => {
    await page.goto('http://127.0.0.1:3000/login');

    await page.fill('input[name="email"]', process.env.TEST_EMAIL);
    await page.fill('input[name="password"]', "' OR '1'='1");

    await page.click('button[type="submit"]');

    await expect(page.getByText('Invalid email or password.')).toBeVisible();
    await expect(page).toHaveURL('http://127.0.0.1:3000/login');
});

// Check that reflected XSS is prevented
test('Reflected XSS is prevented', async ({ page }) => {
    await page.goto('http://127.0.0.1:3000/login');

    await page.fill('input[name="email"]', process.env.TEST_EMAIL);
    await page.fill('input[name="password"]', process.env.TEST_PASSWORD);
    await page.click('button[type="submit"]');

    await expect(page).toHaveURL('http://127.0.0.1:3000/dashboard');

    const payload = "<script>alert('XSS')</script>";
    let popupAppeared = false;

    page.on('dialog', async dialog => {
        popupAppeared = true;
        await dialog.dismiss();
    });

    await page.fill('#searchInput', payload);
    await page.getByRole('button', { name: 'Search', exact: true }).click();

    await expect(page.getByText('Search results for: ' + payload, {
        exact: true
    })).toBeVisible();

    expect(popupAppeared).toBe(false);
});