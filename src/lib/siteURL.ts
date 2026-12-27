/** The site's public address, with no trailing slash. On Railway it follows the address Railway reports. */
export const siteURL = (process.env.SITE_URL || (process.env.RAILWAY_PUBLIC_DOMAIN && `https://${process.env.RAILWAY_PUBLIC_DOMAIN}`) || '').replace(/\/$/, '')
