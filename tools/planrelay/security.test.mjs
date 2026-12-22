// Checklist OWASP Top 10 (2021) para o companion local.
// Na raiz do repositório, com a imagem node:22-alpine disponível:
// docker run --rm --network none --read-only --tmpfs /tmp --user node \
//   -v "$PWD/tools/planrelay:/app:ro" node:22-alpine node --test /app/security.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { apply, emptyState, feedback, markdownFeedback, summary } from './core.mjs';
import { startServer } from './server.mjs';

const plan = { action: 'import', generation: 0, kind: 'plan',
  title: 'Revisão fictícia', content: 'interno@example.invalid' };

test('Datas • mantém o histórico na virada do dia bissexto em UTC', () => {
  const before = '2028-02-29T23:59:59.999Z';
  const after = '2028-03-01T00:00:00.000Z';
  const first = apply(emptyState(), plan, { id: 'demo', revision: 'v1', now: before });
  const next = apply(first.state, { ...plan, generation: 1, id: first.id, content: 'Novo plano' },
    { id: 'unused', revision: 'v2', now: after });
  const [review] = next.state.artifacts;
  assert.equal(review.createdAt, before);
  assert.deepEqual(review.versions.map(v => v.events[0].at), [before, after]);
  assert.equal(summary(review).updatedAt, after);
});

test('A01 • exportações de feedback omitem o texto privado do plano', () => {
  const { state } = apply(emptyState(), plan, { id: 'demo', revision: 'v1', now: '2028-02-29T12:00:00Z' });
  const [review] = state.artifacts;
  for (const output of [JSON.stringify(feedback(review)), markdownFeedback(review)]) {
    assert.ok(output.includes(plan.title));
    assert.ok(!output.includes(plan.content));
  }
});

test('A01 e A07 • protege leitura entre origens e escrita por sessão', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'relay-test-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const { server, origin, db } = await startServer({ path: join(dir, 'state.json') });
  t.after(() => new Promise(resolve => server.close(resolve)));
  const stateUrl = origin + '/api/state';
  const { token } = await (await fetch(stateUrl)).json();
  const foreign = { origin: 'https://example.invalid' };
  const session = { 'x-planrelay-token': token };
  const post = headers => fetch(origin + '/api/action', {
    method: 'POST', headers: { 'content-type': 'application/json', ...headers },
    body: JSON.stringify(plan)
  });
  for (const headers of [{}, { ...session, ...foreign }]) {
    assert.equal((await post(headers)).status, 403);
    assert.deepEqual(db.read(), emptyState());
  }
  assert.equal((await post(session)).status, 200);
  assert.equal(db.read().generation, 1);
  const denied = await fetch(stateUrl, { headers: foreign });
  assert.equal(denied.status, 403);
  const body = await denied.text();
  assert.ok(!body.includes(plan.content) && !body.includes(token));
});
