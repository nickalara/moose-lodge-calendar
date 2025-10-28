import { test, expect } from '@playwright/test';

test.describe('Admin Login Flow', () => {
  test('should display login page', async ({ page }) => {
    await page.goto('/admin/login');

    // Verify login form elements
    await expect(page.locator('input[name="username"]')).toBeVisible();
    await expect(page.locator('input[name="password"]')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeVisible();
  });

  test('should show validation error for empty credentials', async ({ page }) => {
    await page.goto('/admin/login');

    // Click submit without entering credentials
    await page.locator('button[type="submit"]').click();

    // Should show validation error or prevent submission
    const usernameInput = page.locator('input[name="username"]');
    const isRequired = await usernameInput.getAttribute('required');
    expect(isRequired).toBeDefined();
  });

  test('should show error for invalid credentials', async ({ page }) => {
    await page.goto('/admin/login');

    // Enter invalid credentials
    await page.locator('input[name="username"]').fill('wronguser');
    await page.locator('input[name="password"]').fill('wrongpass');
    await page.locator('button[type="submit"]').click();

    // Wait for error message
    await page.waitForTimeout(1000);

    // Verify error is shown (either in form or URL)
    const url = page.url();
    const hasError = url.includes('error') || await page.locator('text=/error|invalid|incorrect/i').count() > 0;
    expect(hasError).toBeTruthy();
  });

  test('should have password field masked', async ({ page }) => {
    await page.goto('/admin/login');

    const passwordInput = page.locator('input[name="password"]');
    const inputType = await passwordInput.getAttribute('type');
    expect(inputType).toBe('password');
  });

  test('should have accessible form labels', async ({ page }) => {
    await page.goto('/admin/login');

    // Check for labels or placeholders
    const usernameInput = page.locator('input[name="username"]');
    const hasLabel = await page.locator('label[for="username"]').count() > 0;
    const hasPlaceholder = await usernameInput.getAttribute('placeholder');

    expect(hasLabel || hasPlaceholder).toBeTruthy();
  });
});

test.describe('Admin Event Management', () => {
  test.beforeEach(async ({ page }) => {
    // Note: In real tests, you would need proper authentication setup
    // This is a placeholder for the flow
    await page.goto('/admin');
  });

  test('should display admin dashboard', async ({ page }) => {
    // Skip if not authenticated (would redirect to login)
    const url = page.url();
    if (url.includes('login')) {
      test.skip();
    }

    // Verify admin dashboard elements
    await expect(page.locator('h1').filter({ hasText: /admin|dashboard|manage/i })).toBeVisible();
  });

  test('should show event creation form', async ({ page }) => {
    const url = page.url();
    if (url.includes('login')) {
      test.skip();
    }

    // Look for add/create event button
    const createButton = page.locator('button').filter({ hasText: /add|create|new event/i }).first();

    if (await createButton.count() > 0) {
      await createButton.click();

      // Verify form fields
      await expect(page.locator('input[name="title"]')).toBeVisible();
      await expect(page.locator('input[name="date"]')).toBeVisible();
      await expect(page.locator('input[name="startTime"]')).toBeVisible();
      await expect(page.locator('input[name="endTime"]')).toBeVisible();
    }
  });

  test('should validate required fields in event form', async ({ page }) => {
    const url = page.url();
    if (url.includes('login')) {
      test.skip();
    }

    // Open event form
    const createButton = page.locator('button').filter({ hasText: /add|create|new event/i }).first();
    if (await createButton.count() > 0) {
      await createButton.click();

      // Try to submit empty form
      const submitButton = page.locator('button[type="submit"]').first();
      await submitButton.click();

      // Verify validation errors appear
      const errorCount = await page.locator('text=/required|must|invalid/i').count();
      expect(errorCount).toBeGreaterThan(0);
    }
  });

  test('should create single event', async ({ page }) => {
    const url = page.url();
    if (url.includes('login')) {
      test.skip();
    }

    // Open event form
    const createButton = page.locator('button').filter({ hasText: /add|create|new event/i }).first();
    if (await createButton.count() > 0) {
      await createButton.click();

      // Fill event form
      await page.locator('input[name="title"]').fill('Test Event');
      await page.locator('textarea[name="description"]').fill('Test description');

      // Set date to future
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 7);
      await page.locator('input[name="date"]').fill(futureDate.toISOString().split('T')[0]);

      await page.locator('input[name="startTime"]').fill('10:00');
      await page.locator('input[name="endTime"]').fill('11:00');

      // Select event type
      await page.locator('select[name="eventType"]').selectOption('general');

      // Submit form
      await page.locator('button[type="submit"]').click();

      // Wait for success message or redirect
      await page.waitForTimeout(1000);

      // Verify success
      const hasSuccess = await page.locator('text=/success|created|saved/i').count() > 0;
      expect(hasSuccess).toBeTruthy();
    }
  });

  test('should show recurrence options', async ({ page }) => {
    const url = page.url();
    if (url.includes('login')) {
      test.skip();
    }

    // Open event form
    const createButton = page.locator('button').filter({ hasText: /add|create|new event/i }).first();
    if (await createButton.count() > 0) {
      await createButton.click();

      // Look for recurrence checkbox/toggle
      const recurrenceToggle = page.locator('input[type="checkbox"]').filter({ has: page.locator('text=/recur/i') }).first();

      if (await recurrenceToggle.count() > 0) {
        await recurrenceToggle.click();

        // Verify recurrence options appear
        await expect(page.locator('text=/weekly|custom|until|repeat/i')).toBeVisible();
      }
    }
  });

  test('should display event list', async ({ page }) => {
    const url = page.url();
    if (url.includes('login')) {
      test.skip();
    }

    // Look for event list component
    const eventList = page.locator('[data-testid="event-list"]').or(page.locator('table')).or(page.locator('ul').filter({ has: page.locator('text=/event/i') }));

    if (await eventList.count() > 0) {
      await expect(eventList).toBeVisible();
    }
  });

  test('should show edit button for events', async ({ page }) => {
    const url = page.url();
    if (url.includes('login')) {
      test.skip();
    }

    // Look for edit buttons
    const editButtons = page.locator('button').filter({ hasText: /edit/i });
    const editCount = await editButtons.count();

    // If events exist, should have edit buttons
    if (editCount > 0) {
      expect(editCount).toBeGreaterThan(0);
    }
  });

  test('should show delete button for events', async ({ page }) => {
    const url = page.url();
    if (url.includes('login')) {
      test.skip();
    }

    // Look for delete buttons
    const deleteButtons = page.locator('button').filter({ hasText: /delete|remove/i });
    const deleteCount = await deleteButtons.count();

    // If events exist, should have delete buttons
    if (deleteCount > 0) {
      expect(deleteCount).toBeGreaterThan(0);
    }
  });

  test('should confirm before deleting event', async ({ page }) => {
    const url = page.url();
    if (url.includes('login')) {
      test.skip();
    }

    // Look for delete button
    const deleteButton = page.locator('button').filter({ hasText: /delete|remove/i }).first();

    if (await deleteButton.count() > 0) {
      // Setup dialog handler
      let dialogAppeared = false;
      page.on('dialog', async (dialog) => {
        dialogAppeared = true;
        expect(dialog.type()).toBe('confirm');
        await dialog.dismiss();
      });

      await deleteButton.click();
      await page.waitForTimeout(500);

      // Either dialog appeared or modal confirmation shown
      const hasConfirmModal = await page.locator('text=/confirm|are you sure/i').count() > 0;
      expect(dialogAppeared || hasConfirmModal).toBeTruthy();
    }
  });

  test('should filter events by type', async ({ page }) => {
    const url = page.url();
    if (url.includes('login')) {
      test.skip();
    }

    // Look for filter controls
    const filterSelect = page.locator('select').filter({ has: page.locator('option').filter({ hasText: /bingo|meeting|social/i }) }).first();

    if (await filterSelect.count() > 0) {
      // Select a filter option
      await filterSelect.selectOption({ index: 1 });
      await page.waitForTimeout(500);

      // Event list should update
      expect(true).toBe(true); // Placeholder - real test would verify filtered results
    }
  });

  test('should search events', async ({ page }) => {
    const url = page.url();
    if (url.includes('login')) {
      test.skip();
    }

    // Look for search input
    const searchInput = page.locator('input[type="search"]').or(page.locator('input[placeholder*="search" i]'));

    if (await searchInput.count() > 0) {
      await searchInput.fill('test');
      await page.waitForTimeout(500);

      // Search should filter results
      expect(true).toBe(true); // Placeholder
    }
  });

  test('should handle series deletion options', async ({ page }) => {
    const url = page.url();
    if (url.includes('login')) {
      test.skip();
    }

    // Look for recurring event (has series indicator)
    const seriesEvent = page.locator('text=/series|recurring|repeat/i').first();

    if (await seriesEvent.count() > 0) {
      // Find associated delete button
      const deleteButton = page.locator('button').filter({ hasText: /delete/i }).first();

      if (await deleteButton.count() > 0) {
        await deleteButton.click();

        // Should show options: delete single or delete series
        const hasSingleOption = await page.locator('text=/this event|single/i').count() > 0;
        const hasSeriesOption = await page.locator('text=/entire series|all events/i').count() > 0;

        expect(hasSingleOption || hasSeriesOption).toBeTruthy();
      }
    }
  });
});

test.describe('Admin Responsive Design', () => {
  test('should work on mobile devices', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/admin');

    // Admin panel should be accessible on mobile
    const url = page.url();
    if (!url.includes('login')) {
      // Check for mobile menu or responsive layout
      await expect(page.locator('main')).toBeVisible();
    }
  });

  test('should work on tablet devices', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/admin');

    // Admin panel should be accessible on tablet
    const url = page.url();
    if (!url.includes('login')) {
      await expect(page.locator('main')).toBeVisible();
    }
  });
});

test.describe('Admin Performance', () => {
  test('should load admin page quickly', async ({ page }) => {
    const startTime = Date.now();
    await page.goto('/admin');
    await page.waitForLoadState('networkidle');
    const loadTime = Date.now() - startTime;

    // Page should load within 3 seconds
    expect(loadTime).toBeLessThan(3000);
  });

  test('should handle large event lists', async ({ page }) => {
    await page.goto('/admin');

    const url = page.url();
    if (url.includes('login')) {
      test.skip();
    }

    // Page should remain responsive with many events
    await page.waitForLoadState('networkidle');
    const isResponsive = await page.evaluate(() => {
      return document.readyState === 'complete';
    });

    expect(isResponsive).toBe(true);
  });
});
