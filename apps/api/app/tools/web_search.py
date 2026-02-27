# TODO: Integrate with a real search API (e.g., SerpAPI, Brave Search, or DuckDuckGo)
# This is a stub that returns mock results.


async def web_search(query: str = "", **_) -> dict:
    if not query:
        return {"error": "No query provided", "results": []}
    mock_results = [
        {
            "title": f"Search result 1 for: {query}",
            "url": "https://example.com/result1",
            "snippet": f"This is a mock search result for your query about '{query}'. In production, real web search results would appear here.",
        },
        {
            "title": f"Search result 2 for: {query}",
            "url": "https://example.com/result2",
            "snippet": f"Another mock result related to '{query}'. Connect a real search API for actual results.",
        },
        {
            "title": f"Search result 3 for: {query}",
            "url": "https://example.com/result3",
            "snippet": f"Third mock result for '{query}'. This stub always returns 3 results without crashing.",
        },
    ]
    return {"query": query, "results": mock_results}
