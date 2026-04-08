import { CATEGORY_COLOR_PRESETS } from '@/src/constants/categories';

export function getCategoryColor(token: string) {
  return CATEGORY_COLOR_PRESETS[token as keyof typeof CATEGORY_COLOR_PRESETS] ?? CATEGORY_COLOR_PRESETS.sky;
}
