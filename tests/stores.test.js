import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { findDomain } from '../stores.js';
const stores = new Set(JSON.parse(fs.readFileSync(new URL('../data/lojas.json', import.meta.url))));

test('reconhece varejistas e subdomínios com portas, caminhos e ponto final', () => {
  for (const site of ['amazon.com.br', 'mercadolivre.com.br', 'shopee.com.br', 'kabum.com.br', 'ebay.com', 'temu.com']) {
    assert.equal(findDomain('https://www.' + site + ':443/produto?x=1', stores), site);
    assert.equal(findDomain('https://' + site.toUpperCase() + './', stores), site);
  }
});
test('não confunde sites imitadores, credenciais ou protocolos internos com lojas', () => {
  for (const address of ['https://notamazon.com.br/', 'https://amazon.com.br.attacker.invalid/', 'https://amazon.com.br@attacker.invalid/', 'chrome://extensions', 'file:///amazon.com.br', 'not a url', undefined, 'https://example.org']) {
    assert.equal(findDomain(address, stores), null, String(address));
  }
});
test('base não tem duplicatas, IPs nem entradas inválidas', () => {
  const list = JSON.parse(fs.readFileSync(new URL('../data/lojas.json', import.meta.url)));
  assert.ok(list.length > 38000);
  assert.equal(list.length, stores.size);
  for (const domain of list) {
    assert.equal(new URL('https://' + domain).hostname, domain);
    assert.ok(domain.includes('.') && !/[\s/:@]/.test(domain), domain);
  }
});
