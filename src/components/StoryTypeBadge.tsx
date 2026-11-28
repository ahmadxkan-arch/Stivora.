import { BadgeCheck, Sparkles, UserCheck } from 'lucide-react';
import type { StoryType } from '../types/story';

export function StoryTypeBadge({ type }: { type: StoryType }) {
  if (type === 'verified') {
    return (
      <span className="badge badge-verified">
        <BadgeCheck size={13} />
        Verified Story
      </span>
    );
  }
  if (type === 'personalized') {
    return (
      <span className="badge badge-personalized">
        <UserCheck size={13} />
        Personalized Story
      </span>
    );
  }
  return (
    <span className="badge badge-ai">
      <Sparkles size={13} />
      AI Original Story
    </span>
  );
}
