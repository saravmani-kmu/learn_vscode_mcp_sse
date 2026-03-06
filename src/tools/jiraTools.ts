import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { createIssue, getIssue, updateIssue } from "../services/jira.js";

export function registerJiraTools(server: McpServer) {
    // Create Issue Tool .. some modification
    server.registerTool(
        "JiraCreateIssue",
        {
            description: "Creates a new Jira issue. Requires JIRA_DOMAIN, JIRA_EMAIL, and JIRA_API_TOKEN environment variables.",
            inputSchema: z.object({
                summary: z.string().describe("The issue summary/title"),
                description: z.string().describe("The issue description")
            })
        },
        async ({ summary, description }) => {
            try {
                const result = await createIssue(summary, description);
                return {
                    content: [{
                        type: "text" as const,
                        text: JSON.stringify({
                            success: true,
                            message: `Issue created successfully`,
                            issue: result
                        }, null, 2)
                    }]
                };
            } catch (error: unknown) {
                const message = error instanceof Error ? error.message : "Unknown error";
                return {
                    content: [{ type: "text" as const, text: `Error creating Jira issue: ${message}` }],
                    isError: true
                };
            }
        }
    );

    // Get Issue Tool
    server.registerTool(
        "JiraGetIssue",
        {
            description: "Retrieves a Jira issue by its key. Requires JIRA_DOMAIN, JIRA_EMAIL, and JIRA_API_TOKEN environment variables.",
            inputSchema: z.object({
                issueKey: z.string().describe("The Jira issue key (e.g., PROJ-123)")
            })
        },
        async ({ issueKey }) => {
            try {
                const issue = await getIssue(issueKey);
                return {
                    content: [{
                        type: "text" as const,
                        text: JSON.stringify({
                            success: true,
                            issue: {
                                key: issue.key,
                                summary: issue.fields.summary,
                                description: issue.fields.description,
                                status: issue.fields.status?.name
                            }
                        }, null, 2)
                    }]
                };
            } catch (error: unknown) {
                const message = error instanceof Error ? error.message : "Unknown error";
                return {
                    content: [{ type: "text" as const, text: `Error retrieving Jira issue: ${message}` }],
                    isError: true
                };
            }
        }
    );

    // Update Issue Tool
    server.registerTool(
        "JiraUpdateIssue",
        {
            description: "Updates a Jira issue. Requires JIRA_DOMAIN, JIRA_EMAIL, and JIRA_API_TOKEN environment variables.",
            inputSchema: z.object({
                issueKey: z.string().describe("The Jira issue key (e.g., PROJ-123)"),
                fields: z.record(z.string(), z.unknown()).describe("Object containing fields to update (e.g., { summary: 'New title' })")
            })
        },
        async ({ issueKey, fields }) => {
            try {
                await updateIssue(issueKey, fields);
                return {
                    content: [{
                        type: "text" as const,
                        text: JSON.stringify({
                            success: true,
                            message: `Issue ${issueKey} updated successfully`
                        }, null, 2)
                    }]
                };
            } catch (error: unknown) {
                const message = error instanceof Error ? error.message : "Unknown error";
                return {
                    content: [{ type: "text" as const, text: `Error updating Jira issue: ${message}` }],
                    isError: true
                };
            }
        }
    );
}
