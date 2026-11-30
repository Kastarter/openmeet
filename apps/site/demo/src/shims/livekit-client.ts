// A simulated livekit-client for the demo.
//
// It implements the part of the LiveKit SDK that apps/web uses (Room,
// participants, track publications, events, data packets) with no network,
// no WebRTC and no media: nobody has a camera, microphones are flags, and
// nothing is ever played. The people in the call and what they say come from
// a "call driver" (src/mock/domains/call-script.ts) that the call domain
// registers with `registerCallDriver`. Real components (CallSessionProvider,
// MeetingStage, live captions, mini call) run unchanged on top of it.

/* eslint-disable @typescript-eslint/no-explicit-any */

import { notAvailable } from "../mock/not-available";

// Event names: the SDK's own string values.
export enum RoomEvent {
  Connected = "connected",
  Reconnecting = "reconnecting",
  SignalReconnecting = "signalReconnecting",
  Reconnected = "reconnected",
  Disconnected = "disconnected",
  ConnectionStateChanged = "connectionStateChanged",
  MediaDevicesChanged = "mediaDevicesChanged",
  ParticipantConnected = "participantConnected",
  ParticipantDisconnected = "participantDisconnected",
  TrackPublished = "trackPublished",
  TrackSubscribed = "trackSubscribed",
  TrackSubscriptionFailed = "trackSubscriptionFailed",
  TrackUnpublished = "trackUnpublished",
  TrackUnsubscribed = "trackUnsubscribed",
  TrackMuted = "trackMuted",
  TrackUnmuted = "trackUnmuted",
  LocalTrackPublished = "localTrackPublished",
  LocalTrackUnpublished = "localTrackUnpublished",
  LocalAudioSilenceDetected = "localAudioSilenceDetected",
  ActiveSpeakersChanged = "activeSpeakersChanged",
  ParticipantMetadataChanged = "participantMetadataChanged",
  ParticipantNameChanged = "participantNameChanged",
  ParticipantAttributesChanged = "participantAttributesChanged",
  ParticipantActive = "participantActive",
  RoomMetadataChanged = "roomMetadataChanged",
  DataReceived = "dataReceived",
  TranscriptionReceived = "transcriptionReceived",
  ConnectionQualityChanged = "connectionQualityChanged",
  TrackStreamStateChanged = "trackStreamStateChanged",
  TrackSubscriptionPermissionChanged = "trackSubscriptionPermissionChanged",
  TrackSubscriptionStatusChanged = "trackSubscriptionStatusChanged",
  AudioPlaybackStatusChanged = "audioPlaybackChanged",
  VideoPlaybackStatusChanged = "videoPlaybackChanged",
  MediaDevicesError = "mediaDevicesError",
  ParticipantPermissionsChanged = "participantPermissionsChanged",
  SignalConnected = "signalConnected",
  RecordingStatusChanged = "recordingStatusChanged",
  ActiveDeviceChanged = "activeDeviceChanged",
  ChatMessage = "chatMessage",
  LocalTrackSubscribed = "localTrackSubscribed",
}

export enum ParticipantEvent {
  TrackPublished = "trackPublished",
  TrackSubscribed = "trackSubscribed",
  TrackUnpublished = "trackUnpublished",
  TrackUnsubscribed = "trackUnsubscribed",
  TrackMuted = "trackMuted",
  TrackUnmuted = "trackUnmuted",
  LocalTrackPublished = "localTrackPublished",
  LocalTrackUnpublished = "localTrackUnpublished",
  ParticipantMetadataChanged = "participantMetadataChanged",
  ParticipantNameChanged = "participantNameChanged",
  DataReceived = "dataReceived",
  TranscriptionReceived = "transcriptionReceived",
  IsSpeakingChanged = "isSpeakingChanged",
  ConnectionQualityChanged = "connectionQualityChanged",
  TrackStreamStateChanged = "trackStreamStateChanged",
  MediaDevicesError = "mediaDevicesError",
  ParticipantPermissionsChanged = "participantPermissionsChanged",
  AttributesChanged = "attributesChanged",
  Active = "active",
}

export enum ConnectionQuality {
  Excellent = "excellent",
  Good = "good",
  Poor = "poor",
  Lost = "lost",
  Unknown = "unknown",
}

export enum ConnectionState {
  Disconnected = "disconnected",
  Connecting = "connecting",
  Connected = "connected",
  Reconnecting = "reconnecting",
  SignalReconnecting = "signalReconnecting",
}

export enum DisconnectReason {
  UNKNOWN_REASON = 0,
  CLIENT_INITIATED = 1,
  DUPLICATE_IDENTITY = 2,
  SERVER_SHUTDOWN = 3,
  PARTICIPANT_REMOVED = 4,
  ROOM_DELETED = 5,
  STATE_MISMATCH = 6,
  JOIN_FAILURE = 7,
}

export enum VideoQuality {
  LOW = 0,
  MEDIUM = 1,
  HIGH = 2,
  OFF = 3,
}

export enum ParticipantKind {
  STANDARD = 0,
  INGRESS = 1,
  EGRESS = 2,
  SIP = 3,
  AGENT = 4,
}

export enum DataPacket_Kind {
  LOSSY = 0,
  RELIABLE = 1,
}

const preset = (width: number, height: number) => ({
  encoding: { maxBitrate: width * height, maxFramerate: 30 },
  resolution: { aspectRatio: width / height, frameRate: 30, height, width },
});

export const VideoPresets = {
  h1080: preset(1920, 1080),
  h180: preset(320, 180),
  h360: preset(640, 360),
  h540: preset(960, 540),
  h720: preset(1280, 720),
  h90: preset(160, 90),
};

export const ScreenSharePresets = {
  h1080fps15: preset(1920, 1080),
  h1080fps30: preset(1920, 1080),
  h720fps15: preset(1280, 720),
  h720fps30: preset(1280, 720),
};

/** The SDK exports Track as a class; apps/web also uses it as a type. */
export interface Track {
  [key: string]: any;
}

export namespace Track {
  export enum Kind {
    Audio = "audio",
    Video = "video",
    Unknown = "unknown",
  }
  export enum Source {
    Camera = "camera",
    Microphone = "microphone",
    ScreenShare = "screen_share",
    ScreenShareAudio = "screen_share_audio",
    Unknown = "unknown",
  }
  export enum StreamState {
    Active = "active",
    Paused = "paused",
    Unknown = "unknown",
  }
}

// --------------------------------------------------------------- emitter

type Listener = (...args: any[]) => void;

/**
 * Every change anywhere in a room bumps its version and fires this internal
 * event, so the components-react shim can re-render on any change.
 */
export const DEMO_CHANGE_EVENT = "demo:change";

class Emitter {
  private listenersByEvent = new Map<string, Listener[]>();

  on(event: string, listener: Listener) {
    const list = this.listenersByEvent.get(event) ?? [];
    list.push(listener);
    this.listenersByEvent.set(event, list);
    return this;
  }

  addListener(event: string, listener: Listener) {
    return this.on(event, listener);
  }

  once(event: string, listener: Listener) {
    const wrapper: Listener = (...args) => {
      this.off(event, wrapper);
      listener(...args);
    };
    return this.on(event, wrapper);
  }

  off(event: string, listener: Listener) {
    const list = this.listenersByEvent.get(event);
    if (list) {
      const index = list.indexOf(listener);
      if (index >= 0) list.splice(index, 1);
    }
    return this;
  }

  removeListener(event: string, listener: Listener) {
    return this.off(event, listener);
  }

  removeAllListeners(event?: string) {
    if (event) this.listenersByEvent.delete(event);
    else {
      // Keep the shim's own change listeners (hooks unsubscribe themselves).
      const keep = this.listenersByEvent.get(DEMO_CHANGE_EVENT);
      this.listenersByEvent.clear();
      if (keep) this.listenersByEvent.set(DEMO_CHANGE_EVENT, keep);
    }
    return this;
  }

  listeners(event: string) {
    return [...(this.listenersByEvent.get(event) ?? [])];
  }

  listenerCount(event: string) {
    return this.listenersByEvent.get(event)?.length ?? 0;
  }

  emit(event: string, ...args: any[]) {
    const list = this.listenersByEvent.get(event);
    if (list) {
      for (const listener of [...list]) {
        try {
          listener(...args);
        } catch (error) {
          console.warn(`[demo call] ${event} listener failed`, error);
        }
      }
    }
    if (event !== DEMO_CHANGE_EVENT) this.changed();
    return Boolean(list?.length);
  }

  protected changed() {
    // Overridden by Room and Participant.
  }
}

// ---------------------------------------------------------- publications

let sidCounter = 0;
const nextSid = (prefix: string) => `${prefix}_demo${(sidCounter += 1).toString(36)}`;

export class TrackPublication extends Emitter {
  readonly trackSid = nextSid("TR");
  isMuted = false;
  isSubscribed = true;
  isEnabled = true;
  isDesired = true;
  isLocal = false;
  /** No media in the demo: there is never a track object. */
  track: any = undefined;
  audioTrack: any = undefined;
  videoTrack: any = undefined;
  mimeType = "";
  simulcasted = false;
  dimensions = undefined;

  constructor(
    readonly kind: Track.Kind,
    readonly source: Track.Source,
    readonly trackName: string,
  ) {
    super();
  }

  get isEncrypted() {
    return false;
  }

  setSubscribed(subscribed: boolean) {
    this.isDesired = subscribed;
  }

  setEnabled(enabled: boolean) {
    this.isEnabled = enabled;
  }

  setVideoQuality(_quality?: VideoQuality) {}
  setVideoDimensions() {}
  setVideoFPS() {}
  mute() {
    this.isMuted = true;
    return Promise.resolve();
  }
  unmute() {
    this.isMuted = false;
    return Promise.resolve();
  }
}

export type LocalTrackPublication = TrackPublication;
export type RemoteTrackPublication = TrackPublication;

// ---------------------------------------------------------- participants

export interface DemoParticipantInit {
  attributes?: Record<string, string>;
  identity: string;
  isAgent?: boolean;
  metadata?: string;
  micMuted?: boolean;
  name: string;
  quality?: ConnectionQuality;
}

export class Participant extends Emitter {
  readonly sid = nextSid("PA");
  identity: string;
  name: string;
  metadata: string | undefined;
  isLocal = false;
  isSpeaking = false;
  audioLevel = 0;
  lastSpokeAt: Date | undefined;
  connectionQuality: ConnectionQuality = ConnectionQuality.Excellent;
  joinedAt: Date = new Date();
  kind: ParticipantKind;
  permissions = { canPublish: true, canPublishData: true, canSubscribe: true, canUpdateMetadata: false, hidden: false, recorder: false };
  trackPublications = new Map<string, TrackPublication>();
  audioTrackPublications = new Map<string, TrackPublication>();
  videoTrackPublications = new Map<string, TrackPublication>();
  /** Set while the participant is in a room. */
  room: Room | null = null;
  private attributeMap: Record<string, string>;

  constructor(init: DemoParticipantInit) {
    super();
    this.identity = init.identity;
    this.name = init.name;
    this.metadata = init.metadata;
    this.attributeMap = { ...(init.attributes ?? {}) };
    this.kind = init.isAgent ? ParticipantKind.AGENT : ParticipantKind.STANDARD;
    if (init.quality) this.connectionQuality = init.quality;
  }

  get attributes() {
    return this.attributeMap;
  }

  get isAgent() {
    return this.kind === ParticipantKind.AGENT;
  }

  /** The SDK's internal setter (livekit-room.ts applyHandState calls it). */
  _setAttributes(next: Record<string, string>) {
    const changed: Record<string, string> = {};
    for (const key of new Set([...Object.keys(this.attributeMap), ...Object.keys(next)])) {
      if (this.attributeMap[key] !== next[key]) changed[key] = next[key] ?? "";
    }
    this.attributeMap = { ...next };
    this.emit(ParticipantEvent.AttributesChanged, changed);
  }

  get isMicrophoneEnabled() {
    const publication = this.getTrackPublication(Track.Source.Microphone);
    return Boolean(publication && !publication.isMuted);
  }

  get isCameraEnabled() {
    return false;
  }

  get isScreenShareEnabled() {
    return false;
  }

  get isEncrypted() {
    return false;
  }

  getTrackPublication(source: Track.Source) {
    for (const publication of this.trackPublications.values()) {
      if (publication.source === source) return publication;
    }
    return undefined;
  }

  getTrackPublicationByName(name: string) {
    for (const publication of this.trackPublications.values()) {
      if (publication.trackName === name) return publication;
    }
    return undefined;
  }

  getTrackPublications() {
    return [...this.trackPublications.values()];
  }

  setVolume(_volume?: number, _source?: Track.Source) {}
  getVolume() {
    return 1;
  }

  /** Adds a microphone publication (muted or not) without events. */
  _addMicrophone(muted: boolean) {
    const publication = new TrackPublication(Track.Kind.Audio, Track.Source.Microphone, "microphone");
    publication.isMuted = muted;
    publication.isLocal = this.isLocal;
    this.trackPublications.set(publication.trackSid, publication);
    this.audioTrackPublications.set(publication.trackSid, publication);
    return publication;
  }

  protected changed() {
    this.room?._bump();
  }
}

export class RemoteParticipant extends Participant {}

export class LocalParticipant extends Participant {
  constructor(init: DemoParticipantInit) {
    super(init);
    this.isLocal = true;
  }

  async setMicrophoneEnabled(enabled: boolean, _options?: unknown) {
    let publication = this.getTrackPublication(Track.Source.Microphone);
    if (!publication) {
      publication = this._addMicrophone(!enabled);
      this.emit(ParticipantEvent.LocalTrackPublished, publication);
      this.room?.emit(RoomEvent.LocalTrackPublished, publication, this);
      return publication;
    }
    if (publication.isMuted === !enabled) return publication;
    publication.isMuted = !enabled;
    const event = enabled ? "TrackUnmuted" : "TrackMuted";
    this.emit(ParticipantEvent[event], publication);
    this.room?.emit(RoomEvent[event], publication, this);
    return publication;
  }

  async setCameraEnabled(enabled: boolean, _options?: unknown) {
    // There is no camera in the demo, and it never asks for one.
    if (enabled && this.room?.state === ConnectionState.Connected && this.room.cameraNoticeAllowed) {
      notAvailable("The camera");
    }
    return undefined;
  }

  async setScreenShareEnabled(enabled: boolean, _options?: unknown, _publishOptions?: unknown) {
    if (enabled) notAvailable("Screen sharing");
    return undefined;
  }

  async publishData(payload: Uint8Array, options: { destinationIdentities?: string[]; reliable?: boolean; topic?: string } = {}) {
    this.room?._onLocalData(payload, options);
  }

  async setAttributes() {
    throw new Error("Participants cannot set their own attributes.");
  }

  async setMetadata() {}
  async setName() {}

  async publishTrack(..._args: any[]) {
    notAvailable("Publishing media");
    return undefined;
  }

  async unpublishTrack() {}

  async sendText() {
    return { id: nextSid("TX") };
  }

  registerRpcMethod() {}
  unregisterRpcMethod() {}
  async performRpc(): Promise<string> {
    return "";
  }

  registerTextStreamHandler() {}
  unregisterTextStreamHandler() {}
}

// -------------------------------------------------------------------- room

export interface DemoCallGrant {
  identity: string;
  meetingId: string;
  metadata: string;
  name: string;
  role: string;
  slug: string;
}

export interface CallDriver {
  /** Called when the visitor connects: add people, start the script. */
  start(room: Room, grant: DemoCallGrant): void;
  /** Called on any disconnect. `reason` is why. */
  stop(room: Room, reason: DisconnectReason): void;
  /** Data the visitor sent (reactions, control messages, caption prefs). */
  onLocalData?(room: Room, payload: Uint8Array, options: { destinationIdentities?: string[]; topic?: string }): void;
}

let driver: CallDriver | null = null;

export function registerCallDriver(next: CallDriver) {
  driver = next;
}

export function decodeDemoToken(token: string): DemoCallGrant | null {
  try {
    const parsed = JSON.parse(decodeURIComponent(escape(atob(token)))) as DemoCallGrant;
    return parsed && typeof parsed.identity === "string" ? parsed : null;
  } catch {
    return null;
  }
}

export function encodeDemoToken(grant: DemoCallGrant) {
  return btoa(unescape(encodeURIComponent(JSON.stringify(grant))));
}

export class Room extends Emitter {
  state: ConnectionState = ConnectionState.Disconnected;
  name = "";
  sid = nextSid("RM");
  metadata: string | undefined = undefined;
  localParticipant: LocalParticipant;
  remoteParticipants = new Map<string, RemoteParticipant>();
  activeSpeakers: Participant[] = [];
  canPlaybackAudio = true;
  canPlaybackVideo = true;
  isRecording = false;
  /** Bumped on every change; read by the components-react shim. */
  demoVersion = 0;
  /** The camera toast only shows for clicks, not for the join-time defaults. */
  cameraNoticeAllowed = false;
  grant: DemoCallGrant | null = null;
  private activeDevices = new Map<string, string>([
    ["audioinput", "demo-mic"],
    ["audiooutput", "demo-speaker"],
    ["videoinput", "demo-cam"],
  ]);
  private bumpQueued = false;

  constructor(readonly options: Record<string, unknown> = {}) {
    super();
    this.localParticipant = new LocalParticipant({ identity: "", name: "" });
    this.localParticipant.room = this;
  }

  get numParticipants() {
    return this.remoteParticipants.size + 1;
  }

  get engine() {
    return undefined;
  }

  /** Coalesces change notifications to one per microtask. */
  _bump() {
    this.demoVersion += 1;
    if (this.bumpQueued) return;
    this.bumpQueued = true;
    queueMicrotask(() => {
      this.bumpQueued = false;
      super.emit(DEMO_CHANGE_EVENT);
    });
  }

  protected changed() {
    this._bump();
  }

  async prepareConnection() {}

  async connect(_url: string, token: string, _options?: unknown) {
    const grant = decodeDemoToken(token);
    if (!grant) throw new Error("Invalid demo token");
    this.grant = grant;
    this.name = grant.slug;
    this.setState(ConnectionState.Connecting);
    await new Promise((resolve) => setTimeout(resolve, 350));
    const local = this.localParticipant;
    local.identity = grant.identity;
    local.name = grant.name;
    local.metadata = grant.metadata;
    local._setAttributes({ "openmeet.role": grant.role });
    local.joinedAt = new Date();
    this.setState(ConnectionState.Connected);
    this.emit(RoomEvent.SignalConnected);
    this.emit(RoomEvent.Connected);
    driver?.start(this, grant);
    // Join-time defaults have run by now; later camera clicks get the notice.
    setTimeout(() => {
      this.cameraNoticeAllowed = true;
    }, 1500);
  }

  async disconnect(_stopTracks?: boolean) {
    this.end(DisconnectReason.CLIENT_INITIATED);
  }

  /** Ends the connection with a reason (the driver uses ROOM_DELETED for "ended for all"). */
  end(reason: DisconnectReason) {
    if (this.state === ConnectionState.Disconnected) return;
    driver?.stop(this, reason);
    for (const participant of this.remoteParticipants.values()) participant.room = null;
    this.remoteParticipants.clear();
    this.activeSpeakers = [];
    this.setState(ConnectionState.Disconnected);
    this.emit(RoomEvent.Disconnected, reason);
  }

  private setState(state: ConnectionState) {
    this.state = state;
    this.emit(RoomEvent.ConnectionStateChanged, state);
  }

  // Helpers the call driver uses.

  addParticipant(init: DemoParticipantInit) {
    const participant = new RemoteParticipant(init);
    participant.room = this;
    participant.joinedAt = new Date();
    if (!init.isAgent) participant._addMicrophone(init.micMuted ?? false);
    this.remoteParticipants.set(participant.identity, participant);
    this.emit(RoomEvent.ParticipantConnected, participant);
    for (const publication of participant.trackPublications.values()) {
      this.emit(RoomEvent.TrackPublished, publication, participant);
      this.emit(RoomEvent.TrackSubscribed, publication.track, publication, participant);
    }
    return participant;
  }

  removeParticipant(identity: string) {
    const participant = this.remoteParticipants.get(identity);
    if (!participant) return;
    this.setSpeaking(participant, false);
    this.remoteParticipants.delete(identity);
    this.emit(RoomEvent.ParticipantDisconnected, participant);
    participant.room = null;
  }

  setSpeaking(participant: Participant, speaking: boolean) {
    if (participant.isSpeaking === speaking) return;
    participant.isSpeaking = speaking;
    participant.audioLevel = speaking ? 0.6 : 0;
    if (speaking) participant.lastSpokeAt = new Date();
    participant.emit(ParticipantEvent.IsSpeakingChanged, speaking);
    const speakers = [...this.remoteParticipants.values(), this.localParticipant].filter((entry) => entry.isSpeaking);
    speakers.sort((a, b) => (b.lastSpokeAt?.getTime() ?? 0) - (a.lastSpokeAt?.getTime() ?? 0));
    this.activeSpeakers = speakers;
    this.emit(RoomEvent.ActiveSpeakersChanged, speakers);
  }

  setMicMuted(participant: Participant, muted: boolean) {
    const publication = participant.getTrackPublication(Track.Source.Microphone);
    if (!publication || publication.isMuted === muted) return;
    publication.isMuted = muted;
    const event = muted ? "TrackMuted" : "TrackUnmuted";
    participant.emit(ParticipantEvent[event], publication);
    this.emit(RoomEvent[event], publication, participant);
  }

  setQuality(participant: Participant, quality: ConnectionQuality) {
    if (participant.connectionQuality === quality) return;
    participant.connectionQuality = quality;
    participant.emit(ParticipantEvent.ConnectionQualityChanged, quality);
    this.emit(RoomEvent.ConnectionQualityChanged, quality, participant);
  }

  setAttributes(participant: Participant, next: Record<string, string>) {
    const before = participant.attributes;
    participant._setAttributes(next);
    const changed: Record<string, string> = {};
    for (const key of new Set([...Object.keys(before), ...Object.keys(next)])) {
      if (before[key] !== next[key]) changed[key] = next[key] ?? "";
    }
    this.emit(RoomEvent.ParticipantAttributesChanged, changed, participant);
  }

  /** Delivers a data packet as if `from` sent it. */
  receiveData(from: Participant, payload: Uint8Array, topic: string) {
    from.emit(ParticipantEvent.DataReceived, payload, DataPacket_Kind.RELIABLE);
    this.emit(RoomEvent.DataReceived, payload, from, DataPacket_Kind.RELIABLE, topic);
  }

  _onLocalData(payload: Uint8Array, options: { destinationIdentities?: string[]; topic?: string }) {
    driver?.onLocalData?.(this, payload, options);
  }

  async switchActiveDevice(kind: string, deviceId: string, _exact?: boolean) {
    this.activeDevices.set(kind, deviceId);
    this.emit(RoomEvent.ActiveDeviceChanged, kind, deviceId);
    return true;
  }

  getActiveDevice(kind: string) {
    return this.activeDevices.get(kind);
  }

  async startAudio() {
    this.canPlaybackAudio = true;
  }

  async startVideo() {}

  getParticipantByIdentity(identity: string) {
    if (this.localParticipant.identity === identity) return this.localParticipant;
    return this.remoteParticipants.get(identity);
  }

  registerTextStreamHandler(_topic: string, _handler: (reader: any, participantInfo: { identity: string }) => void) {}
  unregisterTextStreamHandler(_topic?: string) {}
  registerByteStreamHandler() {}
  unregisterByteStreamHandler() {}
  registerRpcMethod() {}
  unregisterRpcMethod() {}
  setE2EEEnabled() {
    return Promise.resolve();
  }

  static async getLocalDevices(kind?: MediaDeviceKind, _requestPermissions?: boolean) {
    const devices = await navigator.mediaDevices.enumerateDevices();
    return kind ? devices.filter((device) => device.kind === kind) : devices;
  }
}

// ---------------------------------------------------------- local tracks

/** Dictation and voice mode never get a microphone in the demo. */
export async function createLocalAudioTrack(_options?: unknown): Promise<never> {
  notAvailable("The microphone");
  throw new DOMException("The microphone is off in the demo.", "NotAllowedError");
}

export async function createLocalVideoTrack(): Promise<never> {
  throw new DOMException("The camera is off in the demo.", "NotAllowedError");
}

export async function createLocalTracks(): Promise<never[]> {
  throw new DOMException("Camera and microphone are off in the demo.", "NotAllowedError");
}

export function supportsAdaptiveStream() {
  return true;
}

export function supportsDynacast() {
  return true;
}

export function isBrowserSupported() {
  return true;
}

// Types apps/web imports with `import type`.
export type RoomEventCallbacks = Record<string, (...args: any[]) => void>;
export type AudioCaptureOptions = Record<string, unknown>;
export type VideoCaptureOptions = Record<string, unknown>;
export type RemoteTrack = any;
export type LocalAudioTrack = any;
export type LocalTrack = any;
export type TextStreamReader = any;
export type RoomOptions = Record<string, unknown>;
export type TrackPublishOptions = Record<string, unknown>;
