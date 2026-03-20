export const API_ENDPOINTS = {
  STATES: '/state?limit=0',
  DISTRICTS: '/districts',
  COMMISSIONARIES: '/commissionaries',

  USERS: '/users',

  //AUTH
  LOGIN: '/auth/login',
  WHO_AM_I: '/auth/whoami',
  REFRESH: '/auth/refresh-token',
  VERIFY_OTP: '/auth/verify-otp',

  // S3 File Upload
  FILES_UPLOAD_SINGLE: '/files/upload/single',
  FILES_GET_URL: '/files/url',

  // WAREHOUSE
  WAREHOUSE: '/warehouse',
  WAREHOUSE_CONFIG: '/registry/warehouses',
  SHEDS: '/sheds',
  CHAMBERS: '/chamber',
  GATES: '/gate',
  SECTIONS: '/section',

  VEHICLES: '/vehicles',

  CAMERAS: '/iot-devices',
  DEVICE_TYPE: '/device-type',
  DEVICE_SUB_TYPE: '/device-sub-type',

  // USER MANAGEMENT
  ROLES: '/roles',
  PERMISSIONS: '/permissions',

  //streaming
  STREAMING_ADD: '/cameras/add',
  STREAMING_DELETE: '/cameras/remove',

  DEVICE_LOCATIONS: '/device-locations',
  BRANDS: '/brands',
  MODELS: '/models',

  VEHICLE_ENTRIES: '/vehicle-entries',
  WEIGHT_VERIFICATIONS: '/weight-verifications',
  VEHICLE_GATE_EXIT: '/gate-out',
  VEHICLE_LOADING: '/vehicle-loading',
  VEHICLE_UNLOADING: '/vehicle-unloading',
  DASHBOARD: '/dashboard',
};
