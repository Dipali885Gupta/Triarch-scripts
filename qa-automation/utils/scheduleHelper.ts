import { Page } from '@playwright/test';

export class ScheduleHelper {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  /**
   * Clicks the "Schedule Expert Call" button on the landing page
   * @returns Promise that resolves when navigation to schedule demo page is complete
   */
  async clickScheduleExpertCall(): Promise<void> {
    console.log('[ScheduleHelper] clickScheduleExpertCall: waiting for Schedule Expert Call button');
    // Wait for button to be visible
    await this.page.waitForSelector('text=Schedule Expert Call', {
      state: 'visible',
      timeout: 10000
    });

    // Click the button and wait for navigation
    console.log('[ScheduleHelper] clickScheduleExpertCall: clicking Schedule Expert Call');
    await Promise.all([
      this.page.waitForURL('**/schedule-demo'),
      this.page.click('text=Schedule Expert Call')
    ]);

    // Verify we landed on the correct page
    const currentUrl = this.page.url();
    console.log(`[ScheduleHelper] clickScheduleExpertCall: landed on ${currentUrl}`);
    if (!currentUrl.includes('/schedule-demo')) {
      throw new Error(`Expected to navigate to schedule demo page but ended up at: ${currentUrl}`);
    }
  }

  /**
   * Verifies that the Schedule Demo button is present and visible
   * @returns Promise<boolean> true if button is present and visible
   */
  async verifyScheduleDemoButton(): Promise<boolean> {
    try {
      console.log('[ScheduleHelper] verifyScheduleDemoButton: checking presence of Schedule Demo button');
      // Check for button using multiple reliable selectors
      const button = this.page.locator([
        'button:has-text("Schedule Demo")',
        '[data-testid="schedule-demo-button"]',
        'a:has-text("Schedule Demo")',
        '.schedule-demo-btn'
      ].join(','));

      // Wait for any matching element to be visible
      await button.first().waitFor({
        state: 'visible',
        timeout: 10000
      });

      // Verify button is both visible and enabled
      const isVisible = await button.first().isVisible();
      const isEnabled = await button.first().isEnabled();

      console.log(`[ScheduleHelper] verifyScheduleDemoButton: visible=${isVisible} enabled=${isEnabled}`);
      return isVisible && isEnabled;
    } catch (error) {
      console.error('Failed to verify Schedule Demo button:', error);
      return false;
    }
  }

  /**
   * Waits for the schedule demo page to be fully loaded
   * @returns Promise that resolves when page is loaded
   */
  async waitForScheduleDemoPage(): Promise<void> {
    console.log('[ScheduleHelper] waitForScheduleDemoPage: waiting for networkidle');
    await this.page.waitForLoadState('networkidle');
    
    // Additional verification that we're on the right page
    const pageTitle = await this.page.title();
    console.log(`[ScheduleHelper] waitForScheduleDemoPage: page title="${pageTitle}"`);
    if (!pageTitle.toLowerCase().includes('schedule') && !pageTitle.toLowerCase().includes('demo')) {
      throw new Error(`Unexpected page title: ${pageTitle}`);
    }
  }
}