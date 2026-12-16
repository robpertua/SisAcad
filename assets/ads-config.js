/* Sissy Academy ad configuration.
 * Keep provider fields empty until your adult ad network supplies approved tags/zone IDs.
 * The site renders labeled preview placeholders only when showPlaceholders is true.
 */
window.SISSY_AD_CONFIG = {
  enabled: true,
  showPlaceholders: false,
  providerScriptUrl: "",
  publisherId: "",
  zones: {
    leaderboard: "",
    rectangle: "",
    native: "",
    socialBar: "",
    popunder: ""
  },
  socialBar: { enabled: true },
  popunder: { enabled: true, frequencyCapHours: 24 },
  // Adapter contract expected from the loaded provider script:
  // window.SissyAdsProvider.renderSlot({ element, format, zoneId, publisherId })
  // window.SissyAdsProvider.initSocialBar({ zoneId, publisherId })
  // window.SissyAdsProvider.initPopunder({ zoneId, publisherId, frequencyCapHours })
};
