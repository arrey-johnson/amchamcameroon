/** Shared PortalShell label map from the portal i18n namespace. */
export function portalShellLabels(t: (key: string) => string) {
  return {
    badge: t("portalBadge"),
    dashboard: t("navDashboard"),
    profile: t("navProfile"),
    renew: t("navRenew"),
    events: t("navEvents"),
    directory: t("navDirectory"),
    contact: t("navContact"),
    logout: t("logout"),
    liveSite: t("liveSite"),
  };
}
