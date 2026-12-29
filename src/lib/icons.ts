import {
  BadgeCheck,
  CakeSlice,
  CalendarHeart,
  ChefHat,
  Clock,
  Coffee,
  Cookie,
  Croissant,
  Crown,
  Flame,
  FlameKindling,
  Gift,
  HandPlatter,
  HeartHandshake,
  Hourglass,
  Leaf,
  MapPin,
  MessageCircle,
  Milk,
  Navigation,
  Newspaper,
  Phone,
  PhoneCall,
  Quote,
  Sandwich,
  Send,
  ShieldCheck,
  Sparkles,
  Sprout,
  Star,
  Store,
  Sunrise,
  Timer,
  Utensils,
  Video,
  Wheat,
  type LucideIcon,
} from "lucide-react";
import type { IconName } from "@/types/teremok";

/**
 * Реестр иконок: данные ссылаются на иконки строкой (IconName),
 * JSX не знает про lucide напрямую.
 *
 * Здесь только «хлебный» набор: иконок бара, продуктового магазина,
 * стройтоваров и банкетного зала в реестре нет — сайт говорит о выпечке.
 */
export const ICONS: Record<IconName, LucideIcon> = {
  wheat: Wheat,
  sprout: Sprout,
  flame: Flame,
  "flame-kindling": FlameKindling,
  "chef-hat": ChefHat,
  "hand-platter": HandPlatter,
  croissant: Croissant,
  "cake-slice": CakeSlice,
  cookie: Cookie,
  sandwich: Sandwich,
  coffee: Coffee,
  milk: Milk,
  utensils: Utensils,
  timer: Timer,
  hourglass: Hourglass,
  sunrise: Sunrise,
  clock: Clock,
  sparkles: Sparkles,
  "badge-check": BadgeCheck,
  "shield-check": ShieldCheck,
  star: Star,
  gift: Gift,
  crown: Crown,
  "heart-handshake": HeartHandshake,
  "calendar-heart": CalendarHeart,
  quote: Quote,
  store: Store,
  "map-pin": MapPin,
  navigation: Navigation,
  phone: Phone,
  "phone-call": PhoneCall,
  send: Send,
  "message-circle": MessageCircle,
  leaf: Leaf,
  newspaper: Newspaper,
  video: Video,
};

/**
 * Иконка по имени для НЕ-JSX мест (строки, конфиги, логирование).
 * В разметке так не делать: локальная переменная-компонент, собранная прямо
 * в рендере, роняет состояние при каждой перерисовке и нарушает правило
 * react-hooks/static-components. Для JSX есть <Icon …/> (src/components/ui/Icon.tsx).
 */
export function getIcon(name: IconName): LucideIcon {
  return ICONS[name] ?? Sparkles;
}
