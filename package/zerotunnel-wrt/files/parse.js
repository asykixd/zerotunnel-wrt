'use strict';

function parseProfile(input, address) {
	const text = input.trim();
	const client = address.trim();
	if (!/^(?:0|[1-9]\d{0,2})(?:\.(?:0|[1-9]\d{0,2})){3}$/.test(client)
	    || client.split('.').some(part => Number(part) > 255))
		throw new Error('address');
	if (text.length > 4096 || !text.startsWith('vless://'))
		throw new Error('link');

	let url;
	try {
		url = new URL(text);
	} catch (_) {
		throw new Error('link');
	}
	const p = url.searchParams;
	if (p.get('security') !== 'reality'
	    || (p.has('type') && p.get('type') !== 'tcp' && p.get('type') !== 'raw')
	    || (p.has('encryption') && p.get('encryption') !== 'none')
	    || (p.has('headerType') && p.get('headerType') !== 'none'))
		throw new Error('unsupported');

	const profile = {
		client,
		server: url.hostname,
		port: url.port,
		uuid: url.username,
		sni: p.get('sni') || p.get('peer') || '',
		key: p.get('pbk') || '',
		sid: p.get('sid') || '',
		fingerprint: p.get('fp') || 'chrome',
		flow: p.get('flow') || '',
		hybrid: p.get('support-x25519mlkem768') === 'true' ? '1' : '0'
	};
	const hostname = value => /^[a-z0-9](?:[a-z0-9.-]{0,251}[a-z0-9])?$/i.test(value)
		&& !value.includes('..');
	if (!hostname(profile.server) || !hostname(profile.sni) || !profile.port
	    || !(Number(profile.port) >= 1 && Number(profile.port) <= 65535)
	    || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(profile.uuid)
	    || !/^[A-Za-z0-9_-]{43}$/.test(profile.key)
	    || !/^(?:[0-9a-f]{2}){0,8}$/i.test(profile.sid) || url.password)
		throw new Error('link');
	if (!['', 'xtls-rprx-vision'].includes(profile.flow)
	    || !['chrome', 'firefox', 'safari', 'edge', 'ios', 'android', 'random'].includes(profile.fingerprint))
		throw new Error('unsupported');

	return profile;
}

return { parseProfile };
