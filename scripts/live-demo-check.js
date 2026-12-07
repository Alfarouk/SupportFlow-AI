const { readFileSync } = require('node:fs');
const { chromium } = require('@playwright/test');
const { expect } = require('@playwright/test');

async function main() {
  const baseUrl = process.argv[2] || 'http://127.0.0.1:4173/';
  const mode = process.argv[3] || 'full';
  const accessCode = process.env.SUPPORTFLOW_DEMO_CODE || readFileSync('.env.demo-access', 'utf8').trim();
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.goto(baseUrl);
    await page.getByRole('heading', { name: 'TechNova Help Desk' }).waitFor();
    await page.getByLabel('Demo access code').fill(accessCode);
    await page.getByRole('button', { name: 'Unlock chat' }).click();
    async function ask(message, status) {
      const response = page.waitForResponse(res => res.url().endsWith('/webhook/supportflow-chat') &&
        res.request().method() === 'POST', { timeout: 35000 });
      await page.getByRole('textbox', { name: 'Your message' }).fill(message);
      await page.getByRole('button', { name: 'Send' }).click();
      const result = await response;
      expect(result.status()).toBe(200);
      const body = await result.json();
      expect(body.status).toBe(status);
      await expect(page.getByText(body.answer, { exact: true }).last()).toBeVisible();
      console.log(JSON.stringify({ status: body.status, sources: body.sources.map(source => source.id),
        requestId: body.request_id, ticketId: body.ticket_id }));
      return body;
    }
    const answer = await ask('How much does standard shipping cost on orders below EGP 1,500?', 'answered');
    expect(answer.answer).toMatch(/\b60\b/);
    expect(answer.sources.some(source => source.id === 'SHP-003')).toBe(true);
    await expect(page.getByText(/\(SHP-003\)/)).toBeVisible();
    if (mode === 'full') {
      await ask('Who will win the next World Cup?', 'fallback');
      const ticket = await ask('Cancel my order now.', 'escalated');
      expect(ticket.ticket_id).toMatch(/^SF-/);
      await expect(page.getByText('Simulated support ticket ' + ticket.ticket_id)).toBeVisible();
    }
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
