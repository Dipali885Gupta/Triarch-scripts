import { test, expect } from '@playwright/test';
import { ScheduleHelper } from '../utils/scheduleHelper';

test.describe('Schedule Demo Flow', () => {
  // Initialize ScheduleHelper for each test
  let scheduleHelper: ScheduleHelper;

  test.beforeEach(async ({ page }) => {
    scheduleHelper = new ScheduleHelper(page);
    
    // Navigate to the landing page
    await page.goto(process.env.BASE_URL || 'https://staging.triarch.ai');
    await page.waitForLoadState('networkidle');
  });

  test('should navigate to schedule demo page successfully', async ({ page }) => {
    console.log('[Test] schedule-demo: starting navigation test');
    // Take screenshot of initial state
    await page.screenshot({ 
      path: 'reports/schedule-demo-initial.png',
      fullPage: true 
    });

  // Click Schedule Expert Call button and verify navigation
  console.log('[Test] schedule-demo: clicking Schedule Expert Call');
  await scheduleHelper.clickScheduleExpertCall();
    
  // Verify URL
  console.log('[Test] schedule-demo: asserting schedule-demo URL');
  await expect(page).toHaveURL(/.*\/schedule-demo/);

  // Wait for page to be fully loaded
  console.log('[Test] schedule-demo: waiting for schedule demo page to fully load');
  await scheduleHelper.waitForScheduleDemoPage();

  // Verify Schedule Demo button is present
  console.log('[Test] schedule-demo: verifying Schedule Demo button presence');
  const isButtonPresent = await scheduleHelper.verifyScheduleDemoButton();
    expect(isButtonPresent).toBeTruthy();

    // Take screenshot of final state
    await page.screenshot({ 
      path: 'reports/schedule-demo-final.png',
      fullPage: true 
    });
  });

  test('schedule demo button should be visible and enabled', async ({ page }) => {
    // Navigate directly to schedule demo page
    await page.goto('https://staging.triarch.ai/schedule-demo');
    await page.waitForLoadState('networkidle');

    // Verify button state
    const isButtonPresent = await scheduleHelper.verifyScheduleDemoButton();
    expect(isButtonPresent).toBeTruthy();

    // Additional visual verification
    await expect(page.locator('text=Schedule Demo')).toBeVisible();
    await expect(page.locator('text=Schedule Demo')).toBeEnabled();
  });
});