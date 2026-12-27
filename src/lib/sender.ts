/** Reads EMAIL_FROM, written either as an address alone or as "Name <address>". */
export function sender(value = '') {
  const [, name = '', address = ''] = value.trim().replace(/^(["'])(.*)\1$/, '$2').match(/^(.*?)<?([^\s<>]+@[^\s<>]+)>?$/) ?? []
  return {
    name: name.replace(/"/g, '').trim() || 'Nathan Wakeman website',
    address: address || 'onboarding@resend.dev',
  }
}
