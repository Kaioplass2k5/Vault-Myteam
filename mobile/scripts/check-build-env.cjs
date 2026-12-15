// EAS runs this before installing dependencies on the build worker.
const { isIP } = require('node:net');

function isPublicBaseUrl(value) {
  try {
    const url = new URL(value);
    const host = url.hostname.replace(/^\[|\]$/g, '').replace(/\.$/, '');
    if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) return false;
    if (isIP(host) === 6) {
      return !/^(::|fc|fd|fe[89ab])/i.test(host);
    }
    if (isIP(host) === 4) {
      return !/^(0|10|127)\.|^169\.254\.|^192\.168\.|^172\.(1[6-9]|2\d|3[01])\./.test(host);
    }
    return host.includes('.') && !host.endsWith('.localhost') && !host.endsWith('.local');
  } catch {
    return false;
  }
}

const errors = [];
for (const name of ['EXPO_PUBLIC_SUPABASE_URL', 'EXPO_PUBLIC_TUTOR_URL', 'EXPO_PUBLIC_REFERENCE_URL']) {
  if (name !== 'EXPO_PUBLIC_SUPABASE_URL' && !process.env[name]?.trim()) continue;
  if (!isPublicBaseUrl(process.env[name])) {
    errors.push(name + ' phải là URL gốc HTTPS trên máy chủ của nhóm, có thể bao gồm tiền tố đường dẫn.');
  }
}
if (!process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim()) {
  errors.push('Thiếu EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY để đăng nhập.');
}
if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
}
