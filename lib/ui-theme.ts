export const UI_THEME_STORAGE_KEY = "streak-ui-theme";

export const UI_THEMES = [
  {
    value: "trendy",
    label: "트렌디",
    description: "선명한 그라데이션과 빠른 리듬감",
  },
  {
    value: "modern",
    label: "모던",
    description: "차분하고 정돈된 기본 테마",
  },
  {
    value: "classic",
    label: "클래식",
    description: "안정적인 대비와 단정한 분위기",
  },
] as const;

export type UiTheme = (typeof UI_THEMES)[number]["value"];

export const DEFAULT_UI_THEME: UiTheme = "modern";

export function isUiTheme(value: unknown): value is UiTheme {
  return UI_THEMES.some((theme) => theme.value === value);
}

export function getStoredUiTheme(): UiTheme {
  if (typeof window === "undefined") return DEFAULT_UI_THEME;
  const storedTheme = window.localStorage.getItem(UI_THEME_STORAGE_KEY);
  return isUiTheme(storedTheme) ? storedTheme : DEFAULT_UI_THEME;
}

export function applyUiTheme(theme: UiTheme) {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.appTheme = theme;

  if (typeof window !== "undefined") {
    window.localStorage.setItem(UI_THEME_STORAGE_KEY, theme);
    window.dispatchEvent(new CustomEvent("streak-theme-change", { detail: theme }));
  }
}
