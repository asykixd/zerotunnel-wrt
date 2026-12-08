# Zero Tunnel WRT

Лёгкий клиент для OpenWrt с ядром `meow-tiny` и управлением из LuCI. Первый профиль — VLESS Reality/Vision поверх TCP. Ядро ставится отдельным пакетом из [meow-openwrt](https://github.com/mrFrok/meow-openwrt/releases).

## Сборка

GitHub Actions собирает IPK на SDK OpenWrt 23.05.3 (`ramips/mt7621`). Для ручной сборки скопируйте каталог `package/zerotunnel-wrt` в `package/` SDK для версии OpenWrt и архитектуры вашего устройства. Подключите feeds (понадобятся LuCI и curl), затем соберите пакет:

```sh
./scripts/feeds update -a
./scripts/feeds install -a
make defconfig
make package/zerotunnel-wrt/compile V=s
```

Установите пакет `meow-tiny` для своей платформы и собранный пакет `zerotunnel-wrt` через менеджер пакетов вашей версии OpenWrt. Откройте **Сервисы → Zero Tunnel**.

## Подключение

1. Вставьте одиночную ссылку `vless://` и укажите IPv4 устройства из сети `lan`. Для этого устройства лучше закрепить адрес в DHCP.
2. Нажмите **Сохранить**, затем **Проверить сервер**. Проверка делает HTTPS-запрос к `www.gstatic.com/generate_204` через локальный прокси.
3. Нажмите **Включить**. Сервис повторит проверку и перенаправит IPv4 TCP выбранного устройства. TCP/UDP DNS на порту 53, прочий UDP, IPv6 и локальные сети идут напрямую. LuCI показывает эти границы на экране.

При ошибке очередной проверки новые соединения снова идут напрямую. Проверка повторяется каждые 20 секунд, тайм-аут правила перехвата — 45 секунд. Уже открытое соединение может потребовать переподключения. После перезагрузки запуск выполняется вручную.

Сохранённый профиль находится в `/etc/zerotunnel-wrt/profile.json` с правами 0600. Не публикуйте его и не добавляйте в систему контроля версий. При удалении пакета профиль можно удалить вручную.

## Проверки

```sh
node --test tests/*.test.cjs
sh -n package/zerotunnel-wrt/files/service
sh -n package/zerotunnel-wrt/files/run
sh -n package/zerotunnel-wrt/files/rpc
sh -n package/zerotunnel-wrt/files/common
```

Целевая платформа для первого аппаратного прогона — Xiaomi на OpenWrt с `mipsel_24kc`. Для подтверждения совместимости нужны установка на подходящий OpenWrt, проверка маршрутизации и замер overlay/RAM. Форматы подписок и маршрутизация по доменам в эту версию не входят.
