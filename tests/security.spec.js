//security tests from testing plan table
const {test, expect} = require('@playwright/test');
const {USERS, login} = require('./helpers');
const INSECURE = process.env.BRANCH === 'insecure'; //runs on insecure branch

function watchDialogs(page){
    const state = {fired: false};
    page.on('dialog', async (dialog) => {
        state.fired = true;
        await dialog.dismiss();
    });
    return state;
}

test.describe(`SECURITY TESTS, (${INSECURE ? 'insecure' : 'secure'} branch)`, () => {

    test('Security Test 1 SQL Injection: bypass login', async ({ page }) =>{
        await login(page, "'admin' --", 'anything');
        if (INSECURE) {
            await expect(page.getByText('logged in as admin')).toBeVisible();
        } else {
            await expect(page.getByText('Invalid username or password')).toBeVisible();
        }
    });

    test('Security Test 2 SQL Injection: UNION extracts users table', async ({ page }) =>{
        const payload = "x' UNION SELECT id, id, username || ':' || password, email, role, NULL, email FROM users --";
        await page.goto('/search?q=' + encodeURIComponent(payload));
        if (INSECURE) {
            await expect(page.getByText(`admin:${USERS.admin}`)).toBeVisible();
        } else {
            await expect(page.getByText('No posts found')).toBeVisible();
        }
    });

    test('Security Test 3 XSS:Refelcted in search ', async ({ page }) =>{
        const dialogs = watchDialogs(page);
        await page.goto('/search?q=' + encodeURIComponent('<img src=x onerror=alert(1)>'));
        await page.waitForTimeout(500);
        expect(dialogs.fired).toBe(INSECURE);
    });

    test('Security Test 4 XSS:Stored in comments ', async ({ page }) =>{
        const dialogs = watchDialogs(page);
        await login(page, 'bruno', USERS.bruno);
        await page.goto('/posts/2');
        await page.fill('#comment-body', "<script>alert('stored')</script>");
        await page.click('form[action="/posts/2/comments"] button');
        await page.waitForTimeout(500);
        expect(dialogs.fired).toBe(INSECURE);
        if (!INSECURE) {
            await expect(page.getByText("<script>alert('stored')</script>")).toBeVisible(); //should appear as text
        }
    });

    test('Security Test 5 DOM-Based XSS: through URL ', async ({ page }) =>{
        const dialogs = watchDialogs(page);
        await page.goto("/posts/2#from=<img src=x onerror=alert('DOM_XSS')>");
        await page.waitForTimeout(500);
        expect(dialogs.fired).toBe(INSECURE);
    });

    test('Security Test 6 Data Exposure: /api/users', async ({ page }) =>{
        const res = await page.request.get('/api/users');
        if (INSECURE){
            expect(res.status()).toBe(200);
            expect(await res.text()).toContain(USERS.admin);
        } else {
            expect(res.status()).toBe(404);
        }
    });

    test('Security Test 7 Data Exposure: errors show SQL and stack traces', async ({ page }) =>{
        await page.goto('/search?q=' + encodeURIComponent("')"));
        const html = await page.content();
        if (INSECURE){
            expect(html).toContain('SQLITE_ERROR');
        } else {
            expect(html).not.toContain('SQLITE_ERROR');
        }
    });

    test('Security Test 8 Data Exposure: register shows raw db errors', async ({ page }) =>{
        await page.goto('/register');
        await page.fill('#username', 'testuser');
        await page.fill('#email','admin@blogspace.com'); //user email used by admin
        await page.fill('#password','TestUser123!');
        await page.fill('#confirmPassword','TestUser123!');
        await page.click('form[action="/register"] button[type="submit"]');
        if (INSECURE){
            await expect(page.getByText(/SQLITE_CONSTRAINT/)).toBeVisible();
        } else {
            await expect(page.getByText('Username or email already exists')).toBeVisible();
        }
    });

    test('Security Test 9 Log Injection & XSS: secure branch only', async ({ page }) =>{
        test.skip(INSECURE, 'The insecure branch has no logging');
        const dialogs = watchDialogs(page);
        await login(page, '<script>alert(1)</script>', 'blablablabla1212');
        await login(page, 'admin', USERS.admin); 
        await page.goto('/admin/logs');
        await expect(page.getByText('<script>alert(1)</script>').first()).toBeVisible();
        expect(dialogs.fired).toBe(false);
    });
});
