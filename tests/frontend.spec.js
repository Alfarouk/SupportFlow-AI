const { test, expect } = require('@playwright/test');

const endpoint = '**/webhook/supportflow-chat';
const result = (status, answer, sources = [], ticket_id = null) => ({ status, answer, sources, ticket_id });

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('Demo access code').fill('isolated-browser-test');
  await page.getByRole('button', { name: 'Unlock chat' }).click();
});

test('desktop sends one request, renders citations safely and clears chat', async ({ page }) => {
  let requests = 0;
  await page.route(endpoint, async route => {
    const request = route.request().postDataJSON();
    expect(request.message).toBe('What is your return policy?');
    expect(request.session_id).toMatch(/^[a-f0-9-]{36}$/);
    requests += 1;
    await route.fulfill({json:result('answered','Eligible returns within 14 days. <img src=x>',[{id:'RET-001',title:'Return window'}])});
  });
  await page.screenshot({path:'docs/screenshots/desktop.png'});
  await page.getByRole('button',{name:'What is your return policy?'}).click();
  await expect(page.getByText('Return window (RET-001)')).toBeVisible();
  await expect(page.getByText('Eligible returns within 14 days. <img src=x>')).toBeVisible();
  await expect(page.locator('#transcript img')).toHaveCount(0);
  expect(requests).toBe(1);
  await page.getByRole('button',{name:'Clear chat'}).click();
  await expect(page.getByRole('heading',{name:'How can I help?'})).toBeVisible();
  await expect(page.getByText('Return window (RET-001)')).toHaveCount(0);
});

test('mobile shows a saved ticket and fits the viewport', async ({ page }) => {
  await page.setViewportSize({width:390,height:844});
  await page.route(endpoint, route => route.fulfill({json:result('escalated','This needs a simulated support review.',[],'SF-DEMO-TEST')}));
  await page.screenshot({path:'docs/screenshots/mobile.png'});
  await page.getByRole('textbox',{name:'Your message'}).fill('Cancel my order');
  await page.getByRole('button',{name:'Send'}).click();
  await expect(page.getByText('Simulated support ticket SF-DEMO-TEST')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test('retries network failures with the same request ID and shows fallback', async ({ page }) => {
  let first;
  let calls = 0;
  await page.route(endpoint, route => {
    const { request_id } = route.request().postDataJSON();
    calls += 1;
    if (calls === 1) {
      first = request_id;
      return route.abort();
    }
    expect(request_id).toBe(first);
    return route.fulfill({json:result('fallback','There is no approved answer.')});
  });
  const box = page.getByRole('textbox',{name:'Your message'});
  for (let i = 0; i < 2; i++) {
    await box.fill('Do you sell washing machines?');
    await box.press('Enter');
    if (i === 0) await expect(page.getByText(/Could not connect/)).toBeVisible();
  }
  await expect(page.getByText('There is no approved answer.')).toBeVisible();
  await expect(page.getByLabel('You',{exact:true})).toHaveCount(1);
});
