/**
 * Jira REST API client service.
 * Uses environment variables for authentication.
 */

interface JiraIssue {
    key: string;
    fields: {
        summary: string;
        description?: string;
        status?: { name: string };
        [key: string]: unknown;
    };
}

interface JiraCreateResponse {
    id: string;
    key: string;
    self: string;
}

function getJiraConfig() {
    const domain = process.env.JIRA_DOMAIN;
    const token = process.env.JIRA_API_TOKEN;
    const email = process.env.JIRA_EMAIL;
    const projectKey = process.env.JIRA_PROJECT_KEY || 'PROJ';

    if (!domain || !token || !email) {
        throw new Error(
            'Jira configuration missing. Please set JIRA_DOMAIN, JIRA_EMAIL, and JIRA_API_TOKEN environment variables.'
        );
    }

    return { domain, token, email, projectKey };
}

function getAuthHeader(email: string, token: string): string {
    return `Basic ${Buffer.from(`${email}:${token}`).toString('base64')}`;
}

export async function createIssue(
    summary: string,
    description: string
): Promise<JiraCreateResponse> {
    const { domain, token, email, projectKey } = getJiraConfig();

    const response = await fetch(`https://${domain}/rest/api/3/issue`, {
        method: 'POST',
        headers: {
            'Authorization': getAuthHeader(email, token),
            'Content-Type': 'application/json',
            'Accept': 'application/json',
        },
        body: JSON.stringify({
            fields: {
                project: { key: projectKey },
                summary,
                description: {
                    type: 'doc',
                    version: 1,
                    content: [
                        {
                            type: 'paragraph',
                            content: [{ type: 'text', text: description }],
                        },
                    ],
                },
                issuetype: { name: 'Task' },
            },
        }),
    });

    if (!response.ok) {
        const error = await response.text();
        throw new Error(`Failed to create Jira issue: ${response.status} - ${error}`);
    }

    return response.json() as Promise<JiraCreateResponse>;
}

export async function getIssue(issueKey: string): Promise<JiraIssue> {
    const { domain, token, email } = getJiraConfig();

    const response = await fetch(
        `https://${domain}/rest/api/3/issue/${issueKey}`,
        {
            method: 'GET',
            headers: {
                'Authorization': getAuthHeader(email, token),
                'Accept': 'application/json',
            },
        }
    );

    if (!response.ok) {
        const error = await response.text();
        throw new Error(`Failed to get Jira issue: ${response.status} - ${error}`);
    }

    return response.json() as Promise<JiraIssue>;
}

export async function updateIssue(
    issueKey: string,
    fields: Record<string, unknown>
): Promise<void> {
    const { domain, token, email } = getJiraConfig();

    const response = await fetch(
        `https://${domain}/rest/api/3/issue/${issueKey}`,
        {
            method: 'PUT',
            headers: {
                'Authorization': getAuthHeader(email, token),
                'Content-Type': 'application/json',
                'Accept': 'application/json',
            },
            body: JSON.stringify({ fields }),
        }
    );

    if (!response.ok) {
        const error = await response.text();
        throw new Error(`Failed to update Jira issue: ${response.status} - ${error}`);
    }
}
