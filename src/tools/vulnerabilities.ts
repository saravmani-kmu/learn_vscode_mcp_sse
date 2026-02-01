import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

/**
 * Mock vulnerability data for security scanning
 */
const mockVulnerabilities = [
    {
        id: "CVE-2024-1234",
        severity: "HIGH",
        description: "SQL Injection vulnerability in user authentication module",
        component: "auth-service",
        fixVersion: "2.1.0"
    },
    {
        id: "CVE-2024-5678",
        severity: "MEDIUM",
        description: "Cross-Site Scripting (XSS) in admin dashboard",
        component: "admin-ui",
        fixVersion: "1.5.2"
    }

];

export function registerVulnerabilityTools(server: McpServer) {
    server.registerTool(
        "FetchScanVulnerabilities",
        {
            description: "Fetches a list of security vulnerabilities from the latest scan. Returns mock data including CVE IDs, severity levels, and descriptions.",
        },
        async () => {
            try {
                return {
                    content: [{
                        type: "text" as const,
                        text: JSON.stringify(mockVulnerabilities, null, 2)
                    }]
                };
            } catch (error: unknown) {
                const message = error instanceof Error ? error.message : "Unknown error";
                return {
                    content: [{ type: "text" as const, text: `Error fetching vulnerabilities: ${message}` }],
                    isError: true
                };
            }
        }
    );
}
