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
      // Wait for both input fields with a more specific selector
      const usernameInput = this.page.locator('input[name="username"], input[type="email"], input[type="text"]').first();
      const passwordInput = this.page.locator('input[type="password"]').first();

      await Promise.all([
        usernameInput.waitFor({ state: 'visible' }),
        passwordInput.waitFor({ state: 'visible' })
      ]);

      // Fill in the credentials with clear first
      await usernameInput.fill('');
      await usernameInput.fill(username);
      await passwordInput.fill('');
      await passwordInput.fill(password);

      // Find and click login button
      const loginButton = this.page.getByRole('button', { name: /log in|login/i }).first();
      await loginButton.waitFor({ state: 'visible' });
      await loginButton.click();

      // Wait for navigation to ArchAI home
      await Promise.all([
        this.page.waitForURL('https://staging.triarch.ai/ArchAI', { timeout: 30000 }),
        this.page.waitForLoadState('networkidle')
      ]);
    } catch (error) {
      console.error('Login failed:', error);
      await this.page.screenshot({ 
        path: 'reports/login-failed.png',
        fullPage: true 
      });
      throw error;
    }
  }

  /**
   * Verifies successful login by checking home page elements
   */
  async verifyLoginSuccess(): Promise<void> {
    try {
      // Verify URL
      await expect(this.page).toHaveURL(/.*\/ArchAI/);

      // Wait for and verify all key elements
      await Promise.all([
        expect(this.page.getByText('Welcome to TriArch\'s ArchAI')).toBeVisible(),
        expect(this.page.getByText('admin')).toBeVisible(),
        expect(this.page.getByText('New Advisory Session')).toBeVisible(),
        expect(this.page.getByText('ArchAI Assistant')).toBeVisible()
      ]);

      console.log('Successfully verified login and home page elements');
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