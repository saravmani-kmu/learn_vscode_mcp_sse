import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

/**
 * Mock TCI (Test Configuration Items) data
 */
const mockTCIItems = [
    {
        id: "TCI-001",
        name: "API Gateway Configuration",
        type: "infrastructure",
        status: "active",
        lastModified: "2024-01-15T10:30:00Z"
    },
    {
        id: "TCI-002",
        name: "Database Connection Pool",
        type: "database",
        status: "active",
        lastModified: "2024-01-14T15:45:00Z"
    }

];

export function registerTCITools(server: McpServer) {
    server.registerTool(
        "FetchTCIItems",
        {
            description: "Fetches a list of Test Configuration Items (TCI). Returns mock data including item IDs, names, types, and statuses.",
        },
        async () => {
            try {
                return {
                    content: [{
                        type: "text" as const,
                        text: JSON.stringify(mockTCIItems, null, 2)
                    }]
                };
            } catch (error: unknown) {
                const message = error instanceof Error ? error.message : "Unknown error";
                return {
                    content: [{ type: "text" as const, text: `Error fetching TCI items: ${message}` }],
                    isError: true
                };
            }
        }
    );
}
