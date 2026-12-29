import { initializeApp } from 'firebase/app';
import { getAnalytics, isSupported, type Analytics } from 'firebase/analytics';

export const firebaseConfig = {
  apiKey: 'AIzaSyBgqRAIyUO7z-m8h1pKBF4vzZzxTOt8_gs',
  authDomain: 'giardino-bea.firebaseapp.com',
  projectId: 'giardino-bea',
  storageBucket: 'giardino-bea.firebasestorage.app',
  messagingSenderId: '1086082337733',
  appId: '1:1086082337733:web:9261e95452e6159043d9ac',
  measurementId: 'G-TVT1T9B04K',
};

export const app = initializeApp(firebaseConfig);

export let analytics: Analytics | null = null;

if (typeof window !== 'undefined') {
  isSupported()
    .then((supported) => {
      if (supported) {
        analytics = getAnalytics(app);
      }
    })
    .catch(() => null);
}
