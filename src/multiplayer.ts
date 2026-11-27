import type { Scene } from 'three';
import type { CarId, Progress, Seat, Session, SessionMode, Splits, VehicleSample } from '../shared/game.ts';
import { defaultTrack, trackIdentities, type TrackId, type TrackIdentity } from '../shared/tracks.ts';

type Callbacks = {
  vehicle: () => CarId;
  changeVehicle: (car: CarId) => Promise<void>;
  track: () => TrackIdentity;
  changeTrack: (id: TrackId) => Promise<boolean>;
  enter: (session: Session, slot: Seat) => void;
  exit: () => void;
  interrupted: (expired?: boolean) => void;
  unlockAudio: () => void;
};

// The shared driving loop runs without a transport in the single-player edition.
export class Multiplayer {
  readonly connected = false;
  readonly finished = false;
  readonly isOpen = false;
  readonly prestart = false;
  readonly timingConnectionExpired = false;
  readonly mode: SessionMode | undefined = undefined;
  readonly track = trackIdentities[defaultTrack];
  readonly remote = { visiblePosition: undefined, dustSource: undefined };
  readonly diagnostics = { online: false };

  constructor(_scene: Scene, _callbacks: Callbacks) {}

  serverNow() { return performance.timeOrigin + performance.now(); }
  submitAttempt(_number: number, _splits: Splits, _completedAt?: number) { return false; }
  tick(_now: number, _dt: number, _sample: () => VehicleSample, _timing: () => Progress) {}
  renderTrack() {}
  leave() {}
}
