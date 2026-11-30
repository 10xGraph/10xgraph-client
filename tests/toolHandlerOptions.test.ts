import { describe, it, expect, vi } from 'vitest';
import { TenxGraphClient } from '../src/client';
import { RetrievalStrategy } from '../src/endpoints/searchMemory';
import { Message } from '../src/message';

const toolCall = (args: Record<string, unknown>) =>
  new Message('assistant', [
    {
      type: 'remote_tool_call',
      id: 'call-1',
      name: 'my_tool',
      args,
      tool_type: 'remote',
    } as any,
  ]);

const run = async (client: TenxGraphClient, args: Record<string, unknown>) => {
  const executor = (client as any).toolExecutor;
  const results = await executor.executeToolCalls([toolCall(args)]);
  return results[0].content[0];
};

describe('registerToolHandler options', () => {
  it('still works with only a name and a handler', async () => {
    const client = new TenxGraphClient({ baseUrl: 'http://localhost:8000' });
    const handler = vi.fn().mockResolvedValue({ ok: true });
    client.registerToolHandler('my_tool', handler);
    const block = await run(client, { a: 1 });
    expect(handler).toHaveBeenCalledWith({ a: 1 });
    expect(block.status).toBe('completed');
  });

  it('forwards validate and rejects when it returns false', async () => {
    const client = new TenxGraphClient({ baseUrl: 'http://localhost:8000' });
    const handler = vi.fn().mockResolvedValue({ ok: true });
    client.registerToolHandler('my_tool', handler, { validate: () => false });
    const block = await run(client, { a: 1 });
    expect(handler).not.toHaveBeenCalled();
    expect(block.status).toBe('failed');
  });

  it('forwards maxArgsBytes and rejects oversized arguments', async () => {
    const client = new TenxGraphClient({ baseUrl: 'http://localhost:8000' });
    const handler = vi.fn().mockResolvedValue({ ok: true });
    client.registerToolHandler('my_tool', handler, { maxArgsBytes: 10 });
    const block = await run(client, { text: 'x'.repeat(100) });
    expect(handler).not.toHaveBeenCalled();
    expect(block.status).toBe('failed');
  });
});

describe('RetrievalStrategy', () => {
  it('has the TEXT strategy the API accepts', () => {
    expect(RetrievalStrategy.TEXT).toBe('text');
  });
});
