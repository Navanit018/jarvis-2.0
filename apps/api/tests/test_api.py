import pytest
from httpx import AsyncClient


@pytest.mark.asyncio
async def test_health_endpoint(client: AsyncClient):
    response = await client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ok"
    assert "version" in data


@pytest.mark.asyncio
async def test_languages_endpoint(client: AsyncClient):
    response = await client.get("/api/languages")
    assert response.status_code == 200
    data = response.json()
    assert len(data) == 5
    assert "en" in data
    assert "ne" in data
    assert "hi" in data
    assert "bn" in data
    assert "es" in data


@pytest.mark.asyncio
async def test_languages_nepali_transliteration(client: AsyncClient):
    response = await client.get("/api/languages")
    data = response.json()
    ne = data["ne"]
    assert "transliteration_hint" in ne
    assert len(ne["transliteration_hint"]) > 0
    assert "Roman" in ne["transliteration_hint"] or "Romanized" in ne["transliteration_hint"]


@pytest.mark.asyncio
async def test_calculator_safe(client: AsyncClient):
    from app.tools.calculator import calculate
    result = await calculate(expression="2 + 2")
    assert result["result"] == 4

    result = await calculate(expression="10 * 5 - 3")
    assert result["result"] == 47

    result = await calculate(expression="100 / 4")
    assert result["result"] == 25.0


@pytest.mark.asyncio
async def test_calculator_blocks_dangerous():
    from app.tools.calculator import calculate
    result = await calculate(expression="__import__('os').system('ls')")
    assert "error" in result

    result = await calculate(expression="2 ** 10000")
    assert "error" in result

    result = await calculate(expression="1/0")
    assert "error" in result


@pytest.mark.asyncio
async def test_web_search_stub():
    from app.tools.web_search import web_search
    result = await web_search(query="JARVIS AI assistant")
    assert "results" in result
    assert len(result["results"]) == 3
    assert result["query"] == "JARVIS AI assistant"
    for r in result["results"]:
        assert "title" in r
        assert "url" in r
        assert "snippet" in r


@pytest.mark.asyncio
async def test_web_search_no_query():
    from app.tools.web_search import web_search
    result = await web_search(query="")
    assert "error" in result
