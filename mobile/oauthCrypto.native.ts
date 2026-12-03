import { digest, getRandomValues, CryptoDigestAlgorithm } from 'expo-crypto';

// Supabase uses WebCrypto for the PKCE verifier and its SHA-256 challenge.
const cryptoApi = globalThis.crypto ?? {};
if (!globalThis.crypto) Object.defineProperty(globalThis, 'crypto', {value:cryptoApi});
if (!('getRandomValues' in cryptoApi)) Object.defineProperty(cryptoApi, 'getRandomValues', {value:getRandomValues});
if (!('subtle' in cryptoApi)) Object.defineProperty(cryptoApi, 'subtle', {value:{
  digest(algorithm:string, bytes:BufferSource) {
    if (algorithm !== 'SHA-256') throw new Error('Unsupported digest algorithm');
    return digest(CryptoDigestAlgorithm.SHA256, bytes);
  },
}});
