export const PANEL_MOBILE_MQ = "(max-width: 992px)";

export const isPanelMobile = () =>
  typeof window !== "undefined" && window.matchMedia(PANEL_MOBILE_MQ).matches;
