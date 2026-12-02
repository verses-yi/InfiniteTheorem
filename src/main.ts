import {createApp} from 'vue';
import App from './App.vue';
import './style.css';
createApp(App).mount('#app');

if (import.meta.env.PROD && 'serviceWorker' in navigator && window.isSecureContext) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(error => {
      console.warn('Offline installation failed:', error);
    });
  }, {once:true});
}
