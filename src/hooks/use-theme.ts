import { Colors } from '@/constants/theme';

/** アプリの色を返す。v1 はライトモードのみなので常に同じ色。 */
export function useTheme() {
  return Colors;
}
