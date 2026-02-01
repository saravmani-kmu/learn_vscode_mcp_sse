#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { exec } from "child_process";
import { promisify } from "util";

// Import tool registration functions
import { registerVulnerabilityTools } from "./tools/vulnerabilities.js";
import { registerTCITools } from "./tools/tci.js";
import { registerReadWebDataTool } from "./tools/readWebData.js";
import { registerJiraTools } from "./tools/jiraTools.js";
import { browserService } from "./services/browser.js";

const execAsync = promisify(exec);

// Create server instance
const server = new McpServer({
    name: "my-first-mcp",
    version: "1.0.0",
});

// Register built-in tool - get current time
server.registerTool(
    "get_time",
    {
        description: "Gets the current date and time",
    },
    async () => {
        return {
            content: [{ type: "text", text: `Current timesss: ${new Date().toLocaleString()}` }],
        };
    }
);

// Register built-in tool - execute command
server.registerTool(
    "execute_command",
    {
        description: "Executes a command in the terminal and returns the output",
        inputSchema: z.object({
            command: z.string().describe("The command to execute"),
        }),
    },
    async ({ command }) => {
        try {
            const { stdout, stderr } = await execAsync(command);
            return {
                content: [
                    { type: "text" as const, text: `Output:\n${stdout}` },
                    ...(stderr ? [{ type: "text" as const, text: `Error Output:\n${stderr}` }] : []),
                ],
            };
        } catch (error: any) {
            return {
                content: [{ type: "text" as const, text: `Error executing command: ${error.message}` }],
                isError: true,
            };
        }
    }
);

// Register Group A: Mock Data Tools
registerVulnerabilityTools(server);
registerTCITools(server);

// Register Group B: Playwright Integration
registerReadWebDataTool(server);

// Register Group C: Jira API Integration
registerJiraTools(server);

// Graceful shutdown handler
async function cleanup() {
    console.error("Shutting down MCP server...");
    try {
        await browserService.close();
        console.error("Browser closed successfully");
    } catch (error) {
        console.error("Error closing browser:", error);
    }
    process.exit(0);
}

// Register shutdown handlers
process.on("SIGINT", cleanup);
process.on("SIGTERM", cleanup);

// Start the server
async function main() {
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error("MCP Server running on stdio");
    console.error("Available tools: get_time, execute_command, FetchScanVulnerabilities, FetchTCIItems, ReadWebData, JiraCreateIssue, JiraGetIssue, JiraUpdateIssue");
}

main().catch(console.error);
