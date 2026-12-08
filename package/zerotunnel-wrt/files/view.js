'use strict';
'require view';
'require rpc';
'require poll';
'require view.zerotunnel-wrt.parse as profile';

const object = 'zerotunnel-wrt';
const methods = {};
for (const method of ['status', 'check', 'start', 'stop'])
	methods[method] = rpc.declare({ object, method, reject: true });

const saveKeys = ['client', 'server', 'port', 'uuid', 'sni', 'key', 'sid', 'fingerprint', 'flow', 'hybrid'];
const save = rpc.declare({ object, method: 'save', params: saveKeys, reject: true });

const statuses = {
	off: _('Выключен'),
	checking: _('Проверяем соединение…'),
	check_ok: _('Сервер отвечает. Можно включать.'),
	active: _('Туннель включён'),
	direct: _('Туннель недоступен. Трафик идёт напрямую.'),
	no_engine: _('Установите meow-tiny на роутер.'),
	no_lan: _('Сеть lan сейчас недоступна.'),
	bad_profile: _('Сначала сохраните рабочую VLESS-ссылку.'),
	bad_config: _('Meow отклонил конфигурацию.'),
	check_failed: _('Сервер не ответил на проверку через прокси.'),
	engine_exit: _('Meow остановился. Новые соединения идут напрямую после сброса правила.'),
	firewall_error: _('Ошибка применения правил. Проверьте журнал firewall.'),
	stop_first: _('Сначала выключите туннель.'),
	busy: _('Другое действие уже выполняется.'),
	state: _('Ошибка записи настроек.')
};
const profileErrors = {
	address: _('Укажите IPv4 устройства, например 192.168.1.100.'),
	link: _('Вставьте полную VLESS Reality ссылку с ключом, SNI и портом.'),
	unsupported: _('Поддерживается VLESS Reality поверх TCP, с Vision или без него.')
};

return view.extend({
	load() {
		return methods.status();
	},

	render(initial) {
		const link = E('input', {
			id: 'zt-link', type: 'password', class: 'cbi-input-text',
			autocomplete: 'new-password', placeholder: 'vless://…'
		});
		const client = E('input', {
			id: 'zt-ip', type: 'text', class: 'cbi-input-text',
			value: initial.client || '', placeholder: '192.168.1.100'
		});
		const label = E('strong', { 'aria-live': 'polite' });
		const message = E('p', { 'aria-live': 'polite' });
		const buttons = [];
		let busy = false;

		const renderStatus = status => {
			label.textContent = status.engine ? (statuses[status.state] || statuses.off) : statuses.no_engine;
			buttons.forEach(button => {
				button.disabled = busy || (button.dataset.engine === 'yes' && !status.engine);
			});
		};
		let last = initial;
		const refresh = async () => {
			try {
				last = await methods.status();
				renderStatus(last);
			} catch (_) {
				label.textContent = _('Не удалось получить состояние роутера.');
			}
		};
		const button = (title, action, dependsOnEngine) => {
			const element = E('button', {
				type: 'button',
				class: 'btn cbi-button',
				'data-engine': dependsOnEngine ? 'yes' : 'no',
				click: async () => {
					if (busy) return;
					busy = true;
					renderStatus(last);
					message.textContent = '';
					try {
						const result = await action();
						if (!result.ok)
							message.textContent = statuses[result.error] || _('Действие не выполнено.');
						else if (!dependsOnEngine && element === buttons[0]) {
							link.value = '';
							message.textContent = _('Профиль сохранён.');
						}
					} catch (error) {
						message.textContent = profileErrors[error.message] || _('Действие не выполнено.');
					} finally {
						busy = false;
						renderStatus(last);
						await refresh();
					}
				}
			}, title);
			buttons.push(element);
			return element;
		};
		button(_('Сохранить профиль'), () => {
			const parsed = profile.parseProfile(link.value, client.value);
			return save(...saveKeys.map(key => parsed[key]));
		}, false);
		button(_('Проверить сервер'), methods.check, true);
		button(_('Включить'), methods.start, true);
		button(_('Выключить'), methods.stop, false);

		renderStatus(initial);
		poll.add(refresh, 3);

		return E('div', [
			E('h2', _('Zero Tunnel')),
			E('div', { class: 'cbi-section' }, [
				E('p', {}, label),
				E('p', {}, _('Через туннель идёт IPv4 TCP выбранного устройства. DNS на порту 53, UDP, IPv6 и локальная сеть идут напрямую.')),
				E('div', { class: 'cbi-value' }, [
					E('label', { class: 'cbi-value-title', for: 'zt-link' }, _('VLESS Reality')),
					E('div', { class: 'cbi-value-field' }, link)
				]),
				E('div', { class: 'cbi-value' }, [
					E('label', { class: 'cbi-value-title', for: 'zt-ip' }, _('IPv4 устройства')),
					E('div', { class: 'cbi-value-field' }, client)
				]),
				E('div', { class: 'cbi-page-actions' }, buttons),
				message
			])
		]);
	},

	handleSaveApply: null,
	handleSave: null,
	handleReset: null
});
