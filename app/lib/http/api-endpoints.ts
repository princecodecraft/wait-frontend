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

  VEHICLES: '/vehicles',

  CAMERAS: '/iot-devices',

  // USER MANAGEMENT
  ROLES: '/roles',
  PERMISSIONS: '/permissions',
};
