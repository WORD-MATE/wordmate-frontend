import {
  BadgeBronzeIcon,
  BadgeGoldIcon,
  BadgeSilverIcon,
  BadgeTop10Icon,
} from '@/components/icons/WordmateIcons'
import type { BadgeTier } from '@/pages/my-page/myPageData'

const icons: Record<BadgeTier, () => React.ReactElement> = {
  gold: BadgeGoldIcon,
  silver: BadgeSilverIcon,
  bronze: BadgeBronzeIcon,
  top10: BadgeTop10Icon,
}

export default function BadgeIcon({ tier }: { tier: BadgeTier }) {
  const Icon = icons[tier]
  return <Icon />
}
