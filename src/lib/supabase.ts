
import 'react-native-url-polyfill/auto';

import {
  createClient,
  type SupportedStorage,
} from '@supabase/supabase-js';

import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

// ==========================================
// 1. READ ENVIRONMENT VARIABLES
// ==========================================

const supabaseUrl =
  process.env.EXPO_PUBLIC_SUPABASE_URL?.trim().replace(/\/+$/, '');

const supabaseKey =
  process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY?.trim();

// ==========================================
// 2. VALIDATE CONFIGURATION
// ==========================================

if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    'Supabase URL or API Key is missing. Check your .env file.'
  );
}

let parsedUrl: URL;

try {
  parsedUrl = new URL(supabaseUrl);
} catch {
  throw new Error(
    'Invalid Supabase URL. Use the Project URL from Supabase Dashboard.'
  );
}

if (
  parsedUrl.protocol !== 'https:' &&
  parsedUrl.protocol !== 'http:'
) {
  throw new Error('Supabase URL must use HTTPS or HTTP.');
}

// Untuk Supabase Cloud, gunakan URL dasar,
// bukan URL Dashboard atau endpoint /rest/v1.
if (
  parsedUrl.pathname !== '/' ||
  parsedUrl.search ||
  parsedUrl.hash
) {
  throw new Error(
    'Invalid Supabase Project URL. Remove /rest/v1, paths, queries, and fragments.'
  );
}

// ==========================================
// 3. WEB STORAGE
// ==========================================

const webStorage: SupportedStorage = {
  getItem: async (key) => {
    if (typeof localStorage === 'undefined') {
      return null;
    }

    return localStorage.getItem(key);
  },

  setItem: async (key, value) => {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, value);
    }
  },

  removeItem: async (key) => {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(key);
    }
  },
};

// ==========================================
// 4. NATIVE SECURE STORAGE
// ==========================================

const nativeStorage: SupportedStorage = {
  getItem: (key) => SecureStore.getItemAsync(key),

  setItem: (key, value) =>
    SecureStore.setItemAsync(key, value),

  removeItem: (key) =>
    SecureStore.deleteItemAsync(key),
};

// ==========================================
// 5. SELECT STORAGE PLATFORM
// ==========================================

const authStorage =
  Platform.OS === 'web'
    ? webStorage
    : nativeStorage;

// ==========================================
// 6. INITIALIZE SUPABASE CLIENT
// ==========================================

export const supabase = createClient(
  supabaseUrl,
  supabaseKey,
  {
    auth: {
      storage: authStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  }
);

// ==========================================
// 7. EXPORT PROJECT URL
// ==========================================

export { supabaseUrl };
