export type UserRole = 'OWNER' | 'ADMIN' | 'VIEWER';

export type CommandType =
  | 'REQUEST_LOCATION'
  | 'RING_DEVICE'
  | 'START_ALARM'
  | 'STOP_ALARM'
  | 'LOCK_DEVICE'
  | 'ENABLE_LOST_MODE'
  | 'DISABLE_LOST_MODE'
  | 'SEND_LOST_MESSAGE'
  | 'SHOW_EMERGENCY_CONTACT'
  | 'REFRESH_STATUS'
  | 'APPLY_ENTERPRISE_POLICY'
  | 'BLOCK_POWER_OFF'
  | 'RESTRICT_SETTINGS'
  | 'UNPAIR_DEVICE';

export type CommandStatus =
  | 'PENDING'
  | 'SENT'
  | 'DELIVERED'
  | 'AWAITING_APPROVAL'
  | 'EXECUTING'
  | 'COMPLETED'
  | 'FAILED'
  | 'EXPIRED'
  | 'REJECTED'
  | 'UNSUPPORTED';

export type ManagementMode = 'STANDARD_ANDROID' | 'ANDROID_ENTERPRISE_MANAGED';

export interface DeviceCapabilities {
  managementMode: ManagementMode;
  canLocate: boolean;
  canRingAlarm: boolean;
  canLockDevice: boolean;
  canBlockPowerOff: boolean;
  canRestrictSettings: boolean;
  canRemoteSupportScreen: boolean;
  canRemoteSupportCamera: boolean;
  canRemoteSupportMic: boolean;
}

export interface DeviceStatusTelemetry {
  deviceId: string;
  brand: string | null;
  model: string | null;
  androidVersion: string | null;
  apiLevel: number | null;
  appVersion: string | null;
  batteryPercent: number | null;
  isCharging: boolean | null;
  batteryTempCelsius: number | null;
  wifiConnected: boolean | null;
  mobileDataConnected: boolean | null;
  connectionType: 'WIFI' | 'CELLULAR_5G' | 'CELLULAR_4G' | 'CELLULAR_3G' | 'OFFLINE' | 'UNAVAILABLE';
  carrierName: string | null;
  signalStrengthDbm: number | null;
  availableStorageBytes: number | null;
  totalStorageBytes: number | null;
  isOnline: boolean;
  lastOnlineAt: string | null;
}

export interface DeviceLocationPoint {
  id: string;
  deviceId: string;
  latitude: number;
  longitude: number;
  altitudeMeters: number | null;
  altitudeAccuracyMeters: number | null;
  accuracyMeters: number | null;
  speedMps: number | null;
  bearingDegrees: number | null;
  compassHeadingDegrees: number | null;
  provider: 'GPS' | 'FUSED' | 'NETWORK' | 'UNAVAILABLE';
  policyMode: 'NORMAL' | 'LOST_MODE';
  recordedAt: string;
}

export interface RemoteSupportSessionDTO {
  id: string;
  deviceId: string;
  requestedByUserId: string;
  channelType: 'SCREEN' | 'FRONT_CAMERA' | 'REAR_CAMERA' | 'AUDIO';
  status: 'REQUESTED' | 'AWAITING_DEVICE_CONSENT' | 'ACTIVE' | 'REJECTED' | 'ENDED' | 'EXPIRED';
  consentGrantedAt: string | null;
  visibleIndicatorActive: boolean;
  latencyMs: number | null;
  qualityTier: 'HD' | 'SD' | 'LOW' | 'UNAVAILABLE';
  startedAt: string | null;
  endedAt: string | null;
}

export interface GeofenceDTO {
  id: string;
  userId: string;
  deviceId: string | null;
  name: string;
  latitude: number;
  longitude: number;
  radiusMeters: number;
  notifyOnEnter: boolean;
  notifyOnExit: boolean;
  isActive: boolean;
}
