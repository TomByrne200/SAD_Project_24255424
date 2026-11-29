//used by all tests
const USERS = { //from seed.js
    admin: 'AdminPwd1999!',
    bruno: 'BrunoPwd2026!',
    alex: 'AlexPwd2008!',
};

async function login(page,username, password){
    await page.goto('/login');
    await page.fill('#username', username);
    await page.fill('#password', password);
    await page.click('form[action="/login"] button[type="submit"]');
}

module.exports = {USERS, login};