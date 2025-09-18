export const ENV = {
  API_HOST: process.env.NEXT_PUBLIC_API_HOST!,
  COOKIE_DOMAIN: process.env.AUTH_COOKIE_DOMAIN,
  NODE_ENV: process.env.NODE_ENV,
};

if (!ENV.API_HOST) {
  throw new Error('NEXT_PUBLIC_API_HOST is required');
}
