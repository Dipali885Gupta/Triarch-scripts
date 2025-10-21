import { test, expect } from '@playwright/test';
import { LoginHelper } from '../utils/loginHelper';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

test.describe('Login Flow', () => {
  let loginHelper: LoginHelper;

  // Verify required environment variables
  const username = process.env.TEST_USER;
  const password = process.env.TEST_PASS;

  test.beforeEach(async ({ page }) => {
    // Skip tests if credentials are not configured
    test.skip(!username || !password, 'TEST_USER or TEST_PASS not set in .env file');
    
    loginHelper = new LoginHelper(page);
    
    // Navigate to landing page
    await page.goto(process.env.BASE_URL || 'https://staging.triarch.ai');
    await page.waitForLoadState('networkidle');
  });

  test('should login successfully and show home page', async ({ page }) => {
    // Take screenshot of initial state
    await page.screenshot({ 
      path: 'reports/login-start.png',
      fullPage: true 
    });

    // Click Sign in and wait for login page
    await loginHelper.clickSignIn();

    // Take screenshot of login page
    await page.screenshot({ 
      path: 'reports/login-form.png',
      fullPage: true 
    });

    // Perform login
    await loginHelper.login(username!, password!);

    // Verify successful login
    await loginHelper.verifyLoginSuccess();

    // Take screenshot of logged-in state
    await page.screenshot({ 
      path: 'reports/login-success.png',
      fullPage: true 
    });
  });

  test('should show correct elements on home page after login', async ({ page }) => {
    await loginHelper.clickSignIn();
    await loginHelper.login(username!, password!);

    // Verify essential UI elements
    await expect(page.locator('text=New Advisory Session')).toBeVisible();
    await expect(page.locator('text=California')).toBeVisible();
    await expect(page.locator('text=Master Data')).toBeVisible();
    await expect(page.locator('text=Saas')).toBeVisible();
    await expect(page.locator('text=Administration')).toBeVisible();

    // Verify example questions are visible
    await expect(page.locator('text=Example Code Questions')).toBeVisible();
    await expect(page.locator('text=Fire wall rating')).toBeVisible();
    await expect(page.locator('text=Accessibility requirements')).toBeVisible();
  });
});