const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const dir = path.join(__dirname, '../package/zerotunnel-wrt/files');
const load = name => fs.readFileSync(path.join(dir, name), 'utf8');
const { parseProfile } = vm.runInNewContext('(function () {' + load('parse.js') + '})()', { URL });
const link = 'vless://b822bcb1-b20d-4853-9744-7bc6981a9f11@edge.example:443'
	+ '?security=reality&type=tcp&encryption=none&flow=xtls-rprx-vision'
	+ '&sni=cover.example&fp=chrome&pbk=' + 'A'.repeat(43) + '&sid=0011';
const client = '192.168.1.100';

test('imports a Reality/Vision link', () => {
	const parsed = parseProfile(link, client);
	assert.equal(parsed.server, 'edge.example');
	assert.equal(parsed.sni, 'cover.example');
	assert.equal(parsed.port, '443');
	assert.equal(parsed.sid, '0011');
	assert.equal(parsed.flow, 'xtls-rprx-vision');
	assert.equal(parsed.client, client);
});

test('accepts raw TCP alias and optional short ID', () => {
	const parsed = parseProfile(link.replace('type=tcp', 'type=raw').replace('&sid=0011', ''), client);
	assert.equal(parsed.sid, '');
});

test('rejects unsupported transport and encrypted VLESS', () => {
	assert.throws(() => parseProfile(link.replace('type=tcp', 'type=xhttp'), client), /unsupported/);
	assert.throws(() => parseProfile(link.replace('encryption=none', 'encryption=mlkem'), client), /unsupported/);
});

test('rejects invalid key, UUID, port or IPv4', () => {
	for (const bad of [link.replace('A'.repeat(43), 'bad'), link.replace('b822', 'xxxx'), link.replace(':443?', ':0?')])
		assert.throws(() => parseProfile(bad, client), /link/);
	for (const bad of ['192.168.001.2', '192.168.1.256', '::1', client+';'])
		assert.throws(() => parseProfile(link, bad), /address/);
});

test('LuCI JSON descriptors expose only the intended action set', () => {
	const acl = JSON.parse(load('acl.json'))['zerotunnel-wrt'];
	const menu = JSON.parse(load('menu.json'))['admin/services/zerotunnel-wrt'];
	assert.deepEqual(acl.read.ubus['zerotunnel-wrt'], ['status']);
	assert.deepEqual(acl.write.ubus['zerotunnel-wrt'], ['save', 'check', 'start', 'stop']);
	assert.equal(menu.action.path, 'zerotunnel-wrt/view');
});
