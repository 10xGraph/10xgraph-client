import { afterEach, expect, it, vi } from 'vitest';
import { TenxGraphClient, type GraphConditionalEdge } from '../src/index';

afterEach(() => vi.unstubAllGlobals());

const routes: GraphConditionalEdge[] = [{ source: 'A', targets_known: false }];
const edges = [{ id: 'edge', source: '__start__', target: 'A' }];

it.each([
  { label: 'new server', fields: { conditional_edges: routes }, expected: routes },
  { label: 'older server', fields: {}, expected: [] },
])('normalizes conditional routes from a $label', async ({ fields, expected }) => {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue(
      Response.json({
        data: { info: {}, nodes: [], edges, ...fields },
        metadata: { request_id: 'r', timestamp: 't', message: 'OK' },
      })
    )
  );
  const client = new TenxGraphClient({ baseUrl: 'http://localhost:8000' });

  const { data } = await client.graph();
  expect(data.conditional_edges).toEqual(expected);
  expect(data.edges).toEqual(edges);
});
