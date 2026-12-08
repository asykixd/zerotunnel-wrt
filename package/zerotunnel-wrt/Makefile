include $(TOPDIR)/rules.mk

PKG_NAME:=zerotunnel-wrt
PKG_VERSION:=0.1.0
PKG_RELEASE:=1

include $(INCLUDE_DIR)/package.mk

define Package/zerotunnel-wrt
  SECTION:=luci
  CATEGORY:=LuCI
  SUBMENU:=3. Applications
  TITLE:=Zero Tunnel for OpenWrt
  URL:=https://github.com/asykixd/zerotunnel-wrt
  DEPENDS:=+luci-base +rpcd +firewall4 +curl +ca-bundle +libubox +jshn +jsonfilter +flock
  PKGARCH:=all
endef

define Build/Compile
endef

define Package/zerotunnel-wrt/install
	$(INSTALL_DIR) $(1)/etc/init.d $(1)/usr/libexec/rpcd $(1)/usr/share/zerotunnel-wrt
	$(INSTALL_DIR) $(1)/usr/share/rpcd/acl.d $(1)/usr/share/luci/menu.d
	$(INSTALL_DIR) $(1)/www/luci-static/resources/view/zerotunnel-wrt
	$(INSTALL_BIN) ./files/service $(1)/etc/init.d/zerotunnel-wrt
	$(INSTALL_BIN) ./files/rpc $(1)/usr/libexec/rpcd/zerotunnel-wrt
	$(INSTALL_BIN) ./files/run $(1)/usr/share/zerotunnel-wrt/run
	$(INSTALL_DATA) ./files/common $(1)/usr/share/zerotunnel-wrt/common
	$(INSTALL_DATA) ./files/acl.json $(1)/usr/share/rpcd/acl.d/zerotunnel-wrt.json
	$(INSTALL_DATA) ./files/menu.json $(1)/usr/share/luci/menu.d/luci-app-zerotunnel-wrt.json
	$(INSTALL_DATA) ./files/parse.js ./files/view.js $(1)/www/luci-static/resources/view/zerotunnel-wrt/
endef

define Package/zerotunnel-wrt/postinst
#!/bin/sh
[ -n "$IPKG_INSTROOT" ] || {
	/etc/init.d/rpcd reload >/dev/null 2>&1 || /etc/init.d/rpcd restart >/dev/null 2>&1
	rm -f /tmp/luci-indexcache
}
exit 0
endef

$(eval $(call BuildPackage,zerotunnel-wrt))
