//UC test cases for UC-2 Secure branch

const {test, expect} = require('@playwright/test');
const {USERS, login} = require('./helpers');

test.describe('UC-2 Log In', () => {

    test('Test 6 Login – as admin: valid credentials', async ({ page }) =>{
        await login(page, 'admin', USERS.admin);
        await expect(page.getByText('Logged in as admin')).toBeVisible();
        await page.goto('/admin/logs');
        await expect(page.locator('td', {hasText: 'LOGIN_SUCCESS'}).first()).toBeVisible();
    });

    test('Test 7 Login – as admin: invalid password', async ({ page }) =>{
        await login(page, 'admin', 'AdminPwdWrong123!');
        await expect(page.getByText('Invalid username or password')).toBeVisible();
    });

    test('Test 8 Login – admin: wrong username', async ({ page }) =>{
        await login(page, 'notadmin', 'AdminPwdWrong123!');
        await expect(page.getByText('Invalid username or password')).toBeVisible();
    });

    test('Test 9 Login – logout of user: kills session', async ({ page }) =>{
        await login(page, 'bruno', USERS.bruno);
        await page.click('form[action="/logout"] button');
        await expect(page.getByRole('link', {name: /log in/i})).toBeVisible();
        await expect(page.getByText('Logged in as')).toHaveCount(0);
    });


})