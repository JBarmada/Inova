import type { AppState } from '../../shared/schema';
import type { ClipRequest } from './dogClips';
import type { DogPose } from './posePlayback';
import { AnimatedWelcomeWalk } from './AnimatedWelcomeWalk';
import { DogSprite } from './DogSprite';
import type { HTMLAttributes } from 'react';
import type { PoopReaction } from '../../state/poopReaction';
import { PoopScene } from './PoopScene';

export function CompanionWalkStage({ state, pose, clip, walking, walkKey, walkReady, floating, onWalkStart, onWalkComplete, interactions, alert, poop = null }: {
  state: AppState; pose: DogPose; clip: ClipRequest | null; walking: boolean; walkKey: number;
  walkReady: boolean; floating: boolean; onWalkStart: (animated: boolean) => void; onWalkComplete: () => void;
  /** Stroke to pet, click or Enter to bark; in floating mode a press that moves drags the window. */
  interactions?: HTMLAttributes<HTMLDivElement>;
  /** Something is late or due within two hours: show a small "!" speech bubble. */
  alert?: boolean;
  poop?: PoopReaction | null;
}) {
  const entrance = walking && walkReady && !state.settings.reduceMotion;
  const interactive = state.pet.adopted && !walking && interactions;
  const hint = `${state.pet.name}: stroke to pet, click to bark${alert ? '. Something is due soon!' : ''}`;
  return <div className={`dog-stage${entrance ? ' welcome-entrance' : ''}`}
    {...(interactive ? { ...interactions, role: 'button', title: hint } : {})}
    // While walking or before adoption the stage keeps the native drag region; otherwise a press that moves drags.
    data-tauri-drag-region={(floating && !interactive) || undefined}
    tabIndex={floating || interactive ? 0 : undefined}
    aria-label={interactive ? `${hint}. Press Enter to bark.${floating ? ' Focus reveals companion controls.' : ''}`
      : floating ? 'Your dog. Focus to reveal companion controls.' : undefined}>
    {walking ? <div className="walk-entrance-layer"><AnimatedWelcomeWalk key={walkKey} state={state} pose={pose} onStart={onWalkStart} onComplete={onWalkComplete} /></div>
      : <PoopScene reaction={poop} name={state.pet.name} reduced={state.settings.reduceMotion}>
        <DogSprite state={state} pose={poop && pose !== "standing" ? "sitting" : pose} clip={poop ? null : clip} />
      </PoopScene>}
    {alert && !walking && <span className="dog-alert" aria-hidden="true">!</span>}
  </div>;
}
