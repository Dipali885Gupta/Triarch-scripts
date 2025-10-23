import { Page, expect } from '@playwright/test';

export class LoginHelper {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  /**
   * Clicks the Sign in button on landing page
   */
  async clickSignIn(): Promise<void> {
    console.log('[LoginHelper] clickSignIn: waiting for Sign in button');
    // Use a more specific selector for the Sign in button
    // Looking for the button that appears in the header/banner area
    const signInButton = this.page.getByRole('button', { name: 'Sign in' }).first();
    
    // Wait for button to be visible and clickable
    await signInButton.waitFor({ 
      state: 'visible',
      timeout: 10000 
    });

    // Click and wait for navigation
    try {
      console.log('[LoginHelper] clickSignIn: clicking Sign in');
      // Click and wait for navigation to login page
      await Promise.all([
        this.page.waitForURL(url => 
          url.href.includes('triarch-api-staging.azurewebsites.net/Account/Login'),
          { timeout: 20000 }
        ),
        signInButton.click()
      ]);

      // Verify we're on the login page
      await this.page.waitForLoadState('networkidle');
      const url = this.page.url();
      console.log(`[LoginHelper] clickSignIn: landed on ${url}`);
      if (!url.includes('triarch-api-staging.azurewebsites.net/Account/Login')) {
        throw new Error(`Expected to be on login page, but got URL: ${url}`);
      }
    } catch (error) {
      console.error('Failed to navigate to login page:', error);
      await this.page.screenshot({ 
        path: 'reports/login-navigation-failed.png',
        fullPage: true 
      });
      throw error;
    }
  }

  /**
   * Fills in login credentials and submits
   */
  async login(username: string, password: string): Promise<void> {
    try {
      console.log('[LoginHelper] login: waiting for inputs');
      // Wait for both input fields with a more specific selector
      const usernameInput = this.page.locator('input[name="username"], input[type="email"], input[type="text"]').first();
      const passwordInput = this.page.locator('input[type="password"]').first();

      await Promise.all([
        usernameInput.waitFor({ state: 'visible' }),
        passwordInput.waitFor({ state: 'visible' })
      ]);

  // Fill in the credentials with clear first
  console.log('[LoginHelper] login: filling credentials');
  await usernameInput.fill('');
  await usernameInput.fill(username);
  await passwordInput.fill('');
  await passwordInput.fill(password);

      // Find and click login button
      console.log('[LoginHelper] login: clicking login button');
      const loginButton = this.page.getByRole('button', { name: /log in|login/i }).first();
      await loginButton.waitFor({ state: 'visible' });
      await loginButton.click();

      // Wait for navigation to ArchAI home (allow intermediate redirects)
      console.log('[LoginHelper] login: waiting for ArchAI URL');
      await Promise.all([
        this.page.waitForURL(url => url.href.includes('/ArchAI'), { timeout: 60000 }),
        this.page.waitForLoadState('networkidle')
      ]);
      console.log('[LoginHelper] login: navigation to ArchAI completed');
    } catch (error) {
      console.error('Login failed:', error);
      try {
        await this.page.screenshot({ 
          path: 'reports/login-failed.png',
          fullPage: true,
          timeout: 5000
        });
      } catch (screenshotErr) {
        console.warn('Could not capture login-failed screenshot:', screenshotErr);
      }
      throw error;
    }
  }

  /**
   * Verifies successful login by checking home page elements
   */
  async verifyLoginSuccess(): Promise<void> {
    try {
      console.log('[LoginHelper] verifyLoginSuccess: verifying ArchAI page content');
      // Allow intermediate redirects and then verify page content is visible.
      await this.page.waitForURL(url => url.href.includes('/ArchAI'), { timeout: 60000 });
      await this.page.waitForLoadState('networkidle');

      // 1) Primary page heading indicating ArchAI home is loaded
      const heading = this.page.getByRole('heading', { name: /ArchAI Assistant/i });
      console.log('[LoginHelper] verifyLoginSuccess: waiting for heading');
      await heading.waitFor({ state: 'visible', timeout: 20000 });

      // 2) Primary action button
      const newAdvisory = this.page.getByRole('button', { name: 'New Advisory Session' });
      console.log('[LoginHelper] verifyLoginSuccess: waiting for New Advisory Session button');
      await newAdvisory.waitFor({ state: 'visible', timeout: 20000 });

      // Optionally verify welcome text if present (non-strict)
      const welcome = this.page.getByText("Welcome to TriArch's ArchAI", { exact: true });
      if (await welcome.count() > 0) {
        console.log('[LoginHelper] verifyLoginSuccess: awaiting welcome text (if any)');
        await welcome.first().waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
      }

      console.log('[LoginHelper] verifyLoginSuccess: verification finished');
    } catch (error) {
      console.error('Failed to verify login success:', error);
      await this.page.screenshot({ 
        path: `reports/verification-failed-${Date.now()}.png`,
        fullPage: true 
      });
      throw error;
    }
  }
}