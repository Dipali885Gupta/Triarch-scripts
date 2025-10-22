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
    console.log('[Test] should login successfully and show home page: starting');
    // Take screenshot of initial state
    await page.screenshot({ 
      path: 'reports/login-start.png',
      fullPage: true 
    });

    // Click Sign in and wait for login page
  console.log('[Test] clicking sign in');
  await loginHelper.clickSignIn();

    // Take screenshot of login page
    await page.screenshot({ 
      path: 'reports/login-form.png',
      fullPage: true 
    });

  // Perform login
  console.log('[Test] performing login with provided credentials');
  await loginHelper.login(username!, password!);

  // Verify successful login
  console.log('[Test] verifying login success');
  await loginHelper.verifyLoginSuccess();

    // Take screenshot of logged-in state
    console.log('[Test] taking screenshot of logged-in state');
    await page.screenshot({ 
      path: 'reports/login-success.png',
      fullPage: true 
    });
  });


});