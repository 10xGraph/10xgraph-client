import { describe, it, expect, vi, beforeEach } from 'vitest';
import { storeMemory, MemoryType } from '../src/endpoints/storeMemory';
import { updateMemory } from '../src/endpoints/updateMemory';
import { searchMemory, MemoryOrigin, TRUSTED_ORIGINS } from '../src/endpoints/searchMemory';
import { listMemories } from '../src/endpoints/listMemories';

const fetchMock = vi.fn();
global.fetch = fetchMock;
const ctx = { baseUrl: 'http://localhost:8000', timeout: 5000, debug: false };

const ok = (data: unknown) =>
  new Response(JSON.stringify({ data, metadata: {} }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
const sentBody = () => JSON.parse(fetchMock.mock.calls[0][1].body);

describe('Memory provenance fields', () => {
  beforeEach(() => fetchMock.mockReset());

  it('exports MemoryOrigin values and TRUSTED_ORIGINS', () => {
    expect(Object.values(MemoryOrigin)).toEqual(['user', 'agent', 'tool', 'system']);
    expect(TRUSTED_ORIGINS).toEqual(['user', 'system']);
  });

  it('storeMemory sends expires_at only when given', async () => {
    const req = { content: 'x', memory_type: MemoryType.SEMANTIC, category: 'c' };
    fetchMock.mockResolvedValueOnce(ok({ memory_id: 'm1' }));
    await storeMemory(ctx, { ...req, expires_at: '2027-01-01T00:00:00+00:00' });
    expect(sentBody().expires_at).toBe('2027-01-01T00:00:00+00:00');

    fetchMock.mockReset();
    fetchMock.mockResolvedValueOnce(ok({ memory_id: 'm1' }));
    await storeMemory(ctx, req);
    expect('expires_at' in sentBody()).toBe(false);
  });

  it('updateMemory sends expires_at only when given', async () => {
    fetchMock.mockResolvedValueOnce(ok({ success: true, data: {} }));
    await updateMemory(ctx, { memoryId: 'm1', content: 'x', expires_at: '2027-01-01T00:00:00Z' });
    expect(sentBody().expires_at).toBe('2027-01-01T00:00:00Z');

    fetchMock.mockReset();
    fetchMock.mockResolvedValueOnce(ok({ success: true, data: {} }));
    await updateMemory(ctx, { memoryId: 'm1', content: 'x' });
    expect('expires_at' in sentBody()).toBe(false);
  });

  it('searchMemory sends origins (with null) and returns origin and expires_at', async () => {
    fetchMock.mockResolvedValueOnce(
      ok({
        results: [{ id: 'm1', content: 'x', origin: 'agent', expires_at: '2027-01-01T00:00:00Z' }],
      })
    );
    const res = await searchMemory(ctx, { query: 'q', origins: [MemoryOrigin.USER, null] });
    expect(sentBody().origins).toEqual(['user', null]);
    expect(res.data.results[0].origin).toBe('agent');
    expect(res.data.results[0].expires_at).toBe('2027-01-01T00:00:00Z');

    fetchMock.mockReset();
    fetchMock.mockResolvedValueOnce(ok({ results: [] }));
    await searchMemory(ctx, { query: 'q' });
    expect('origins' in sentBody()).toBe(false);
  });

  it('listMemories sends origins and returns origin and expires_at', async () => {
    fetchMock.mockResolvedValueOnce(
      ok({ memories: [{ id: 'm1', content: 'x', origin: null, expires_at: null }] })
    );
    const res = await listMemories(ctx, { origins: TRUSTED_ORIGINS });
    expect(sentBody().origins).toEqual(['user', 'system']);
    expect(res.data.memories[0].origin).toBeNull();

    fetchMock.mockReset();
    fetchMock.mockResolvedValueOnce(ok({ memories: [] }));
    await listMemories(ctx, {});
    expect('origins' in sentBody()).toBe(false);
  });
});
