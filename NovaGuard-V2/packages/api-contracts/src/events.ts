export const API_ROUTES = {
  AUTH: {
    REGISTER: '/api/v1/auth/register',
    LOGIN: '/api/v1/auth/login',
    REFRESH: '/api/v1/auth/refresh',
    VERIFY_EMAIL: '/api/v1/auth/verify-email',
    PASSWORD_RESET_REQUEST: '/api/v1/auth/password-reset/request',
    PASSWORD_RESET_CONFIRM: '/api/v1/auth/password-reset/confirm',
    TOTP_SETUP: '/api/v1/auth/2fa/setup',
    TOTP_VERIFY: '/api/v1/auth/2fa/verify',
    REAUTH: '/api/v1/auth/reauth',
    SESSIONS: '/api/v1/auth/sessions',
  },
  DEVICES: {
    LIST: '/api/v1/devices',
    PAIRING_CODE: '/api/v1/devices/pairing-code',
    PAIR_CONFIRM: '/api/v1/devices/pair/confirm',
    DETAIL: (id: string) => `/api/v1/devices/${id}`,
    STATUS: (id: string) => `/api/v1/devices/${id}/status`,
    CAPABILITIES: (id: string) => `/api/v1/devices/${id}/capabilities`,
    PERMISSIONS: (id: string) => `/api/v1/devices/${id}/permissions`,
  },
  LOCATIONS: {
    REPORT: (deviceId: string) => `/api/v1/devices/${deviceId}/locations`,
    HISTORY: (deviceId: string) => `/api/v1/devices/${deviceId}/locations/history`,
  },
  COMMANDS: {
    DISPATCH: (deviceId: string) => `/api/v1/devices/${deviceId}/commands`,
    ACK: (commandId: string) => `/api/v1/commands/${commandId}/ack`,
    RESULT: (commandId: string) => `/api/v1/commands/${commandId}/result`,
  },
  LOST_MODE: {
    ENABLE: (deviceId: string) => `/api/v1/devices/${deviceId}/lost-mode/enable`,
    DISABLE: (deviceId: string) => `/api/v1/devices/${deviceId}/lost-mode/disable`,
    HISTORY: (deviceId: string) => `/api/v1/devices/${deviceId}/lost-mode/history`,
  },
  REMOTE_SUPPORT: {
    REQUEST: (deviceId: string) => `/api/v1/devices/${deviceId}/remote-support/request`,
    CONSENT: (sessionId: string) => `/api/v1/remote-support/${sessionId}/consent`,
    END: (sessionId: string) => `/api/v1/remote-support/${sessionId}/end`,
  },
  GEOFENCES: {
    BASE: '/api/v1/geofences',
  },
  PRIVACY: {
    EXPORT: '/api/v1/privacy/export',
    DELETE_ACCOUNT: '/api/v1/privacy/delete-account',
  },
} as const;

export const WS_EVENTS = {
  DEVICE_HEARTBEAT: 'device:heartbeat',
  DEVICE_ONLINE: 'device:online',
  DEVICE_OFFLINE: 'device:offline',
  LOCATION_UPDATE: 'location:update',
  STATUS_UPDATE: 'status:update',
  COMMAND_DISPATCH: 'command:dispatch',
  COMMAND_STATUS: 'command:status',
  LOST_MODE_CHANGED: 'lost_mode:changed',
  GEOFENCE_TRIGGERED: 'geofence:triggered',
  WEBRTC_REQUEST: 'webrtc:request',
  WEBRTC_CONSENT: 'webrtc:consent',
  WEBRTC_OFFER: 'webrtc:offer',
  WEBRTC_ANSWER: 'webrtc:answer',
  WEBRTC_ICE: 'webrtc:ice-candidate',
  WEBRTC_END: 'webrtc:end',
} as const;
