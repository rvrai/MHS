# 🧠 MCP Server Workflow Guide

> **Last Updated:** 2026-05-30 | **Total Servers:** 11 | **Status:** 11 Ready

---

## 📊 MCP Server Inventory

| # | Server | Status | Auth | Purpose |
|---|--------|--------|------|---------|
| 1 | **Playwright (Microsoft)** | ✅ Ready | None | Browser automation & testing |
| 2 | **Firecrawl** | ✅ Ready | API Key | Web scraping, crawling, search |
| 3 | **Hyperbrowser** | ✅ Ready | API Key | Web scraping & browser agents |
| 4 | **Context7** | ✅ Ready | API Key | Library documentation lookup |
| 5 | **GenAI Toolbox** | ✅ Ready | None | Database queries (demo hospital DB) |
| 6 | **Playwright (ExecuteAutomation)** | ✅ Ready | None | Browser automation & HTTP requests |
| 7 | **Sequential Thinking** | ✅ Ready | None | Structured problem-solving |
| 8 | **Memory** | ✅ Ready | None | Persistent knowledge graph |
| 9 | **Software Planning** | ✅ Ready | None | Planning sessions & todos |
| 10 | **Web Research** | ✅ Ready | None | Google search & page visits |
| 11 | **Parallel Web Task** | ✅ Ready | None | Remote task execution |

---

## 🔀 Decision Flow: Which MCP Server to Use?

```
USER REQUEST
     │
     ├─ Contains "browser", "navigate", "click", "screenshot", "test"?
     │    ├─ YES → playwright-mcp (Microsoft) — primary browser automation
     │    └─ Also check → playwright-mcp (ExecuteAutomation) — secondary browser + HTTP
     │
     ├─ Contains "scrape", "crawl", "search the web", "extract data from URL"?
     │    ├─ For single pages with known URL → Firecrawl (scrape)
     │    ├─ For multi-page crawling → Firecrawl (crawl) or Hyperbrowser (crawl)
     │    ├─ For open-ended web search → Firecrawl (search)
     │    ├─ For JavaScript-heavy SPAs → Hyperbrowser (browser agents)
     │    └─ For simple Google search → Web Research (search_google)
     │
     ├─ Contains "documentation", "how to use", "API reference", "library"?
     │    └─ YES → Context7 (resolve-library-id → query-docs)
     │
     ├─ Contains "database", "SQL", "query", "schema", "table"?
     │    └─ YES → GenAI Toolbox (execute-sql, get-table-schema, list-tables)
     │
     ├─ Contains "think through", "reason", "analyze", "solve step by step"?
     │    └─ YES → Sequential Thinking (sequentialthinking)
     │
     ├─ Contains "remember", "store", "knowledge", "entity", "graph"?
     │    └─ YES → Memory (create_entities, read_graph, search_nodes)
     │
     ├─ Contains "plan", "todo", "task list", "project structure"?
     │    └─ YES → Software Planning (start_planning, add_todo, get_todos)
     │
     ├─ Contains "search google", "visit page", "web research"?
     │    └─ YES → Web Research (search_google, visit_page)
     │
     └─ None match? → Use Cline's built-in tools (read_file, write_to_file, execute_command, etc.)
```

---

## 🛠️ Server Details & Use Cases

### 1. Playwright (Microsoft) — `github.com/microsoft/playwright-mcp`
**Primary browser automation engine.**

**Tools:** browser_navigate, browser_click, browser_type, browser_snapshot, browser_screenshot, browser_fill_form, browser_evaluate, browser_tabs, browser_network_requests, etc.

**When to use:**
- Navigating websites and capturing page content
- Filling forms, clicking buttons, interacting with UI
- Taking screenshots of web pages
- Running JavaScript in browser context
- Inspecting network requests
- Testing web applications

**❌ Do NOT use for:**
- Scraping structured data at scale → use Firecrawl
- Searching for pages to visit → use Firecrawl search or Web Research

---

### 2. Firecrawl — `github.com/mendableai/firecrawl-mcp-server`
**Primary web data extraction engine. Fast, cached, structured.**

**Tools:** firecrawl_scrape, firecrawl_crawl, firecrawl_search, firecrawl_map, firecrawl_extract, firecrawl_agent, firecrawl_monitor_*

**When to use:**
- **firecrawl_scrape** — Extract content from a single known URL (markdown, HTML, JSON)
- **firecrawl_crawl** — Extract content from multiple linked pages on a domain
- **firecrawl_search** — Search the web for information (replaces Google search for most cases)
- **firecrawl_map** — Discover all URLs on a website (use before scraping to find the right page)
- **firecrawl_extract** — Extract structured data (prices, names, specs) using JSON schema
- **firecrawl_agent** — Autonomous multi-step web research (last resort, slower)
- **firecrawl_monitor_*** — Monitor pages for changes over time

**❌ Do NOT use for:**
- Simple browser interactions → use Playwright
- Library/API documentation → use Context7 (more targeted)
- Local file operations → use Cline built-in tools

**Best Practices:**
- Always prefer `firecrawl_scrape` with markdown format for content extraction
- Use `firecrawl_map` + `firecrawl_scrape` combo instead of `firecrawl_crawl` for large sites
- Always call `firecrawl_search_feedback` after a search to improve results and get credit refund

---

### 3. Hyperbrowser — `github.com/hyperbrowserai/mcp`
**Advanced browser agents for complex interactions.**

**Tools:** scrape_webpage, crawl_webpages, extract_structured_data, browser_use_agent, openai_computer_use_agent, claude_computer_use_agent, search_with_bing, profile management

**When to use:**
- JavaScript-heavy SPAs that Firecrawl can't handle
- Complex multi-step browser workflows with AI agents
- Bing search (alternative to Firecrawl search)
- Structured data extraction with schema
- Persistent browser profiles for authenticated sessions

**❌ Do NOT use for:**
- Simple scraping from static pages → use Firecrawl
- Quick browser interactions → use Playwright (Microsoft)

---

### 4. Context7 — `github.com/upstash/context7-mcp`
**Up-to-date library and framework documentation.**

**Tools:** resolve-library-id, query-docs

**When to use:**
- Looking up API references for any library/framework
- Finding code examples and best practices
- Understanding how to use a specific function or feature
- Researching library capabilities before implementation

**Usage pattern:**
1. Call `resolve-library-id` with the library name and your query
2. Use the returned library ID to call `query-docs` with your specific question

**❌ Do NOT use for:**
- General web searches → use Firecrawl search
- Project-specific questions → use built-in code analysis tools

---

### 5. GenAI Toolbox — `github.com/googleapis/genai-toolbox`
**SQL database interaction (demo hospital database).**

**Tools:** execute-sql, list-tables, get-table-schema, list-departments, get-doctors-by-department, search-doctors

**When to use:**
- Running SQL queries against the connected database
- Exploring database schema and table structures
- Querying hospital-related demo data (departments, doctors)

**❌ Do NOT use for:**
- Writing code that accesses databases → use built-in tools
- Production database operations (this is a demo DB)

---

### 6. Playwright (ExecuteAutomation) — `github.com/executeautomation/mcp-playwright`
**Secondary browser automation with HTTP request capabilities.**

**Tools:** playwright_navigate, playwright_click, playwright_fill, playwright_screenshot, playwright_get, playwright_post, playwright_put, playwright_patch, playwright_delete, playwright_get_visible_text, playwright_get_visible_html, code generation sessions

**When to use:**
- Browser automation when Microsoft Playwright isn't the right fit
- HTTP GET/POST/PUT/PATCH/DELETE requests with headers and auth tokens
- Extracting visible text/HTML from pages
- Generating Playwright test code from recorded sessions

**❌ Do NOT use for:**
- Primary browser tasks → prefer Microsoft Playwright
- Web scraping at scale → use Firecrawl

---

### 7. Sequential Thinking — `github.com/modelcontextprotocol/servers/tree/main/src/sequentialthinking`
**Structured problem-solving and reasoning.**

**Tools:** sequentialthinking

**When to use:**
- Breaking down complex problems into steps
- Multi-step reasoning that may need course correction
- Tasks where you need to question/revise previous thoughts
- Planning and design with room for iteration

**❌ Do NOT use for:**
- Simple, straightforward tasks
- Code execution (use built-in tools)
- When you can directly answer without extended reasoning

---

### 8. Memory — `github.com/modelcontextprotocol/servers/tree/main/src/memory`
**Persistent knowledge graph storage.**

**Tools:** create_entities, create_relations, add_observations, delete_entities, delete_observations, delete_relations, read_graph, search_nodes, open_nodes

**Auto-approved:** create_entities, read_graph

**When to use:**
- Storing information that should persist across sessions
- Building a knowledge graph of entities and their relationships
- Remembering user preferences, project details, or decisions
- Organizing information as interconnected nodes

**❌ Do NOT use for:**
- Temporary session data (this is persistent)
- Large file storage (use filesystem)
- Replacing built-in code analysis

---

### 9. Software Planning — `github.com/NightTrek/Software-planning-mcp`
**Project planning and task management.**

**Tools:** start_planning, save_plan, add_todo, remove_todo, get_todos, update_todo_status

**When to use:**
- Starting a new development planning session
- Creating structured todo lists with complexity scores
- Tracking implementation progress
- Saving and retrieving implementation plans

**❌ Do NOT use for:**
- Code execution or implementation
- Replacing git for version control

---

### 10. Web Research — `github.com/pashpashpash/mcp-webresearch`
**Google search and web page content extraction.**

**Tools:** search_google, visit_page, take_screenshot

**Available Prompts:** agentic-research (iterative web research with dialogue)

**When to use:**
- Quick Google searches (simpler than Firecrawl search)
- Visiting and extracting content from specific pages
- Taking screenshots of research pages

**❌ Do NOT use for:**
- Structured data extraction → use Firecrawl
- Library docs → use Context7
- Large-scale crawling → use Firecrawl

---

### 11. Parallel Web Task — `github.com/parallel-web/task-mcp`
**Remote web task execution.**

**Type:** URL-based (not stdio)

**When to use:**
- Delegating tasks to remote execution environment
- Running web-based tasks asynchronously

---

## 🔗 Composite Workflows

### Web Research Workflow
```
1. Firecrawl search (find relevant pages)
2. Firecrawl scrape (extract content from best results)
3. Memory (store key findings as knowledge graph)
4. Software Planning (add findings as todos if actionable)
```

### Code Implementation Workflow
```
1. Context7 (look up library API documentation)
2. Sequential Thinking (reason through approach)
3. Built-in tools (write code, run tests)
4. Playwright (test UI if applicable)
```

### Data Extraction Workflow
```
1. Firecrawl map (discover page structure)
2. Firecrawl scrape (extract data from target pages)
3. If SPA/hard to scrape → Hyperbrowser agents
4. GenAI Toolbox (if database queries needed)
```

### Project Planning Workflow
```
1. Software Planning (start_planning, add_todos)
2. Memory (store plan structure)
3. Sequential Thinking (reason through complex decisions)
```

### Deep Research Workflow
```
1. Firecrawl search (initial search)
2. Firecrawl scrape (extract top results)
3. Web Research search_google (alternative search results)
4. Firecrawl agent (autonomous deep research if needed)
5. Memory (persist research findings)
6. Sequential Thinking (synthesize conclusions)
```

---

## ⚡ Quick Reference: Tool Selection Cheat Sheet

| User Says... | Use... |
|---|---|
| "Look up React useEffect" | Context7 → query-docs |
| "Search for best Node.js ORMs" | Firecrawl → firecrawl_search |
| "Go to this URL and click the button" | Playwright (Microsoft) → browser_navigate + browser_click |
| "Scrape all product prices from this site" | Firecrawl → firecrawl_scrape (JSON mode) |
| "Remember that the user prefers pnpm" | Memory → create_entities |
| "Plan out the API endpoints" | Software Planning → start_planning + add_todo |
| "How do I solve this algorithm?" | Sequential Thinking → sequentialthinking |
| "Show me the database schema" | GenAI Toolbox → get-table-schema |
| "Make a POST request to this API" | Playwright (ExecuteAutomation) → playwright_post |