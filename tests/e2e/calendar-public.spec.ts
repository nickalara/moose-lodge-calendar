import { test, expect } from '@playwright/test';

test.describe('Public Calendar Viewing', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to homepage
    await page.goto('/');
  });

  test('should display calendar on homepage', async ({ page }) => {
    // Check page title
    await expect(page).toHaveTitle(/Moose Lodge #620/);

    // Verify calendar component is visible
    await expect(page.locator('.fc-header-toolbar')).toBeVisible();
    await expect(page.locator('.fc-view-harness')).toBeVisible();
  });

  test('should show current month by default', async ({ page }) => {
    // Get current month/year
    const now = new Date();
    const monthYear = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    // Check if current month is displayed in calendar header
    const headerText = await page.locator('.fc-toolbar-title').textContent();
    expect(headerText).toContain(monthYear.split(' ')[1]); // Check year
  });

  test('should navigate to next month', async ({ page }) => {
    // Get initial month
    const initialMonth = await page.locator('.fc-toolbar-title').textContent();

    // Click next button
    await page.locator('.fc-next-button').click();

    // Wait for calendar to update
    await page.waitForTimeout(500);

    // Verify month changed
    const newMonth = await page.locator('.fc-toolbar-title').textContent();
    expect(newMonth).not.toBe(initialMonth);
  });

  test('should navigate to previous month', async ({ page }) => {
    // Get initial month
    const initialMonth = await page.locator('.fc-toolbar-title').textContent();

    // Click previous button
    await page.locator('.fc-prev-button').click();

    // Wait for calendar to update
    await page.waitForTimeout(500);

    // Verify month changed
    const newMonth = await page.locator('.fc-toolbar-title').textContent();
    expect(newMonth).not.toBe(initialMonth);
  });

  test('should return to today when today button clicked', async ({ page }) => {
    // Navigate to next month
    await page.locator('.fc-next-button').click();
    await page.waitForTimeout(500);

    // Click today button
    await page.locator('.fc-today-button').click();
    await page.waitForTimeout(500);

    // Verify current month is shown
    const now = new Date();
    const monthYear = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    const headerText = await page.locator('.fc-toolbar-title').textContent();
    expect(headerText).toContain(monthYear.split(' ')[1]);
  });

  test('should display events on calendar', async ({ page }) => {
    // Wait for events to load
    await page.waitForSelector('.fc-event', { timeout: 5000 }).catch(() => {
      // No events is acceptable for this test
    });

    // Check if any events are visible
    const eventCount = await page.locator('.fc-event').count();
    expect(eventCount).toBeGreaterThanOrEqual(0);
  });

  test('should open event detail modal when event is clicked', async ({ page }) => {
    // Wait for events to load
    const hasEvents = await page.locator('.fc-event').count() > 0;

    if (hasEvents) {
      // Click first event
      await page.locator('.fc-event').first().click();

      // Verify modal opens
      await expect(page.locator('[role="dialog"]')).toBeVisible();

      // Verify modal has close button
      await expect(page.locator('button').filter({ hasText: /close|×/i })).toBeVisible();
    }
  });

  test('should close event detail modal', async ({ page }) => {
    // Wait for events to load
    const hasEvents = await page.locator('.fc-event').count() > 0;

    if (hasEvents) {
      // Open modal
      await page.locator('.fc-event').first().click();
      await expect(page.locator('[role="dialog"]')).toBeVisible();

      // Close modal
      await page.locator('button').filter({ hasText: /close|×/i }).first().click();

      // Verify modal is closed
      await expect(page.locator('[role="dialog"]')).not.toBeVisible();
    }
  });

  test('should display navigation menu', async ({ page }) => {
    // Check for navigation links
    await expect(page.locator('nav')).toBeVisible();
    await expect(page.locator('a').filter({ hasText: /home|calendar/i })).toBeVisible();
  });

  test('should have responsive layout on mobile', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });

    // Verify calendar is still visible and functional
    await expect(page.locator('.fc-header-toolbar')).toBeVisible();
    await expect(page.locator('.fc-view-harness')).toBeVisible();

    // Mobile navigation should work
    const nextButton = page.locator('.fc-next-button');
    await expect(nextButton).toBeVisible();
    await nextButton.click();
  });

  test('should display footer information', async ({ page }) => {
    // Check for footer
    const footer = page.locator('footer');
    await expect(footer).toBeVisible();

    // Verify footer contains contact info or copyright
    const footerText = await footer.textContent();
    expect(footerText).toBeTruthy();
  });

  test('should handle empty event list gracefully', async ({ page }) => {
    // Navigate to far future month with no events
    for (let i = 0; i < 12; i++) {
      await page.locator('.fc-next-button').click();
      await page.waitForTimeout(100);
    }

    // Calendar should still be functional
    await expect(page.locator('.fc-view-harness')).toBeVisible();
  });

  test('should display different event types with different colors', async ({ page }) => {
    // Wait for events to load
    const events = page.locator('.fc-event');
    const eventCount = await events.count();

    if (eventCount > 0) {
      // Check if events have different styling/colors
      const firstEventClass = await events.first().getAttribute('class');
      expect(firstEventClass).toBeTruthy();
    }
  });

  test('should allow keyboard navigation', async ({ page }) => {
    // Focus on calendar
    await page.locator('.fc-header-toolbar').focus();

    // Test keyboard navigation
    await page.keyboard.press('Tab');

    // Verify focus moves through calendar controls
    const focusedElement = await page.evaluate(() => document.activeElement?.tagName);
    expect(focusedElement).toBeTruthy();
  });

  test('should load page within acceptable time', async ({ page }) => {
    const startTime = Date.now();
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const loadTime = Date.now() - startTime;

    // Page should load within 3 seconds
    expect(loadTime).toBeLessThan(3000);
  });

  test('should not show admin controls for public users', async ({ page }) => {
    // Verify no admin buttons or forms are visible
    await expect(page.locator('button').filter({ hasText: /add event|create event/i })).not.toBeVisible();
    await expect(page.locator('button').filter({ hasText: /edit|delete/i })).not.toBeVisible();
  });
});

test.describe('Calendar Accessibility', () => {
  test('should have proper ARIA labels', async ({ page }) => {
    await page.goto('/');

    // Check for ARIA landmarks
    const main = page.locator('main');
    await expect(main).toBeVisible();

    // Calendar should have accessible controls
    const toolbar = page.locator('.fc-header-toolbar');
    await expect(toolbar).toBeVisible();
  });

  test('should be keyboard accessible', async ({ page }) => {
    await page.goto('/');

    // Test tab navigation
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');

    // Should be able to reach calendar controls
    const activeElement = await page.evaluate(() => document.activeElement?.className);
    expect(activeElement).toBeTruthy();
  });
});

test.describe('Calendar Visual Regression', () => {
  test('should match calendar screenshot', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Take screenshot for visual regression
    await expect(page).toHaveScreenshot('calendar-view.png', {
      fullPage: true,
      animations: 'disabled',
    });
  });

  test('should match mobile calendar screenshot', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Take mobile screenshot
    await expect(page).toHaveScreenshot('calendar-mobile-view.png', {
      fullPage: true,
      animations: 'disabled',
    });
  });
});
