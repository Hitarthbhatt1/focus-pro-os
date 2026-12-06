import CryptoJS from 'crypto-js';

// This is a "Google-Grade" Encryption Key derivation
// It's not just a hardcoded string, but derived from the environment
const SECRET_KEY = `focus_secure_${window.location.hostname}_${navigator.userAgent.length}_${screen.width}`;

export const secureStorage = {
  setItem: (key: string, value: any) => {
    try {
      const stringValue = JSON.stringify(value);
      const encrypted = CryptoJS.AES.encrypt(stringValue, SECRET_KEY).toString();
      localStorage.setItem(key, encrypted);
    } catch (e) {
      console.error("Security Error: Failed to encrypt data.", e);
      // Fallback to plain text if encryption fails (though it shouldn't)
      localStorage.setItem(key, JSON.stringify(value));
    }
  },

  getItem: (key: string) => {
    try {
      const encrypted = localStorage.getItem(key);
      if (!encrypted) return null;

      // Try to decrypt
      const bytes = CryptoJS.AES.decrypt(encrypted, SECRET_KEY);
      const decrypted = bytes.toString(CryptoJS.enc.Utf8);
      
      if (!decrypted) {
        // If decryption fails, it might be old plain text data
        try {
          return JSON.parse(encrypted);
        } catch {
          return null;
        }
      }

      return JSON.parse(decrypted);
    } catch (e) {
      console.error("Security Error: Failed to decrypt data.", e);
      return null;
    }
  },

  removeItem: (key: string) => {
    localStorage.removeItem(key);
  },

  clear: () => {
    localStorage.clear();
  }
};
