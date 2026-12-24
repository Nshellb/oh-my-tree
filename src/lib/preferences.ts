/**
 * Visitor choices kept in localStorage. The first option is the default, and the
 * toolbar steps through them in this order.
 */
export const PREFERENCES = {
  theme: ["dark", "light"],
  snow: ["on", "off"],
  view: ["classic", "3d", "retro"],
} as const;

export type PreferenceKey = keyof typeof PREFERENCES;
export type PreferenceValue<K extends PreferenceKey> =
  (typeof PREFERENCES)[K][number];

/**
 * Copies saved choices to data attributes on <html>. Runs while the HTML is parsed,
 * so CSS shows the right state in the first paint, before React hydrates.
 */
export const RESTORE_SCRIPT = `try{var p=${JSON.stringify(PREFERENCES)};for(var k in p){var v=localStorage.getItem(k);if(p[k].indexOf(v)>=0)document.documentElement.dataset[k]=v}}catch(e){}`;
