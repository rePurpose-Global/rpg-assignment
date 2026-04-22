import './assets/main.css'

import { createApp } from 'vue'
import App from './App.vue'
import { initializeAuth } from './lib/auth'
import router from './router'

async function bootstrap() {
  await initializeAuth()

  const app = createApp(App)

  app.use(router)

  await router.isReady()
  app.mount('#app')
}

void bootstrap()
