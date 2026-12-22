import test from 'node:test';
import assert from 'node:assert/strict';
import { validDate, publicReview, activeSession, mayApprove } from './policies.mjs';

for (const [day, expected] of [
  ['2028-02-29', true], ['2027-02-29', false], ['2100-02-29', false],
  ['2026-04-31', false], ['2026-2-01', false], ['2026-12-31', true]
]) test('Calendário • ' + day, () => assert.equal(validDate(day), expected));

for (const decision of ['pending', 'approved']) {
  test('Resumo público • ' + decision, () => {
    const fields = { id: 'plan-' + decision, title: 'Plano ' + decision, decision };
    const review = Object.freeze({ ...fields, content: 'Rascunho interno',
      author: { email: 'demo@example.invalid' }, comments: ['Nota interna'], extra: 17 });
    const original = structuredClone(review);
    assert.deepEqual(publicReview(review), fields);
    assert.deepEqual(review, original);
  });
}

const now = '2028-03-01T00:00:00Z';
const session = { verified: true, revoked: false, expiresAt: '2028-02-29T21:15:00-03:00' };
for (const [label, input, expected] of [
  ['vigente', session, true],
  ['ausente', null, false],
  ['sem verificação', { ...session, verified: false }, false],
  ['revogada', { ...session, revoked: true }, false],
  ['limite exato', { ...session, expiresAt: now }, false],
  ['expirada', { ...session, expiresAt: '2028-03-01T00:30:00+01:00' }, false],
  ['data inválida', { ...session, expiresAt: 'inválida' }, false]
]) test('Sessão • ' + label, () => assert.equal(activeSession(input, now), expected));

const review = Object.freeze({ workspace: 'azul', authorId: 'a' });
const reviewer = { id: 'b', workspace: 'azul', role: 'reviewer' };
for (const [label, member, expected] of [
  ['revisor', reviewer, true],
  ['autor', { ...reviewer, id: 'a' }, false],
  ['leitor', { ...reviewer, role: 'reader' }, false],
  ['outro espaço', { ...reviewer, workspace: 'verde' }, false],
  ['sem vínculo', null, false]
]) test('Aprovação • ' + label, () => assert.equal(mayApprove(member, review), expected));
