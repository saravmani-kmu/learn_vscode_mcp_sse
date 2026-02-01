import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { browserService } from "../services/browser.js";

export function registerReadWebDataTool(server: McpServer) {
    server.registerTool(
        "ReadWebData",
        {
            description: "Reads content from a web page using Playwright. Opens the page, waits for network to be idle, and extracts text content.",
            inputSchema: z.object({
                url: z.string().url().optional().describe("The URL to read content from. Defaults to https://playwright.dev/")
            })
        },
        async ({ url }) => {
            try {
                const targetUrl = url || "https://playwright.dev/";
                const page = await browserService.getPage();

                await page.goto(targetUrl, {
                    waitUntil: 'networkidle',
                    timeout: 30000
                });

                // Extract page title and main content
                const title = await page.title();
                const content = await page.evaluate(() => {
                    // Get main content, excluding scripts and styles
                    const body = document.body;
                    const scripts = body.querySelectorAll('script, style, noscript');
                    scripts.forEach(s => s.remove());
                    return body.innerText.trim().slice(0, 5000); // Limit content size
                });

                return {
                    content: [{
                        type: "text" as const,
                        text: JSON.stringify({
                            url: targetUrl,
                            title,
                            content
                        }, null, 2)
                    }]
                };
            } catch (error: unknown) {
                const message = error instanceof Error ? error.message : "Unknown error";
                return {
                    content: [{ type: "text" as const, text: `Error reading web data: ${message}` }],
                    isError: true
                };
            }
        }
    );
}
