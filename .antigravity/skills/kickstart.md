# TASK: Implement Specialized MCP Tools for TypeScript Server

**Role:** Senior TypeScript Developer
**Context:** I have a scaffolded MCP (Model Context Protocol) server using the `@modelcontextprotocol/sdk`. I need you to implement specific tools and services using the `stdio` transport.

---

### 1. Tool Implementation Details

#### **Group A: Mock Data Tools**
- **FetchScanVulnerabilities**: Create a tool that returns a hardcoded array of vulnerability objects (e.g., ID, severity, description).
- **FetchTCIItems**: Create a tool that returns a hardcoded list of TCI items.

#### **Group B: Playwright Integration**
- **Tool Name**: `ReadWebData`
- **Requirement**: 
    - use chrome browser
    - Implement a **Singleton pattern** for the Playwright browser. Launch the browser once when the server starts (headless mode).
    - Use the existing browser instance to navigate, wait for the network to be idle, and extract text/content from `https://playwright.dev/`.
    - Handle cleanup/closing on server shutdown.

#### **Group C: Jira API Integration**
- **Requirements**: Use the Jira REST API.
- **Auth**: Fetch the Jira Token and Domain from `process.env.JIRA_API_TOKEN` and `process.env.JIRA_DOMAIN` (or VS Code configuration).
- **Tools**:
    1. **JiraCreateIssue**: Accept `summary` and `description`.
    2. **JiraGetIssue**: Accept `issueKey`.
    3. **JiraUpdateIssue**: Accept `issueKey` and a dynamic `fields` object.

---

### 2. Technical Constraints & Architecture
- **Language**: TypeScript.
- **Validation**: Use `zod` for all tool input schemas.
- **Transport**: `StdioServerTransport`.
- **Modularity**: 
    - Place Jira logic in `src/services/jira.ts`.
    - Place Playwright logic in `src/services/browser.ts`.
    - Register all tools in the main entry point (`src/index.ts`).
- **Error Handling**: Every tool must be wrapped in a try-catch block, returning a clean error message to the MCP client if an API or browser action fails.
 