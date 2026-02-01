import { Browser, Page, chromium } from 'playwright';

/**
 * Singleton pattern for Playwright browser management.
 * Launches browser once and reuses the instance.
 */
class BrowserService {
    private static instance: BrowserService | null = null;
    private browser: Browser | null = null;
    private page: Page | null = null;

    private constructor() { }

    static getInstance(): BrowserService {
        if (!BrowserService.instance) {
            BrowserService.instance = new BrowserService();
        }
        return BrowserService.instance;
    }

    async getBrowser(): Promise<Browser> {
        if (!this.browser) {
            this.browser = await chromium.launch({ headless: true, channel: 'chrome' });
        }
        return this.browser;
    }

    async getPage(): Promise<Page> {
        if (!this.page || this.page.isClosed()) {
            const browser = await this.getBrowser();
            this.page = await browser.newPage();
        }
        return this.page;
    }

    async close(): Promise<void> {
        if (this.page && !this.page.isClosed()) {
            await this.page.close();
            this.page = null;
        }
        if (this.browser) {
            await this.browser.close();
            this.browser = null;
        }
        BrowserService.instance = null;
    }
}

export const browserService = BrowserService.getInstance();
