import { createApp } from 'vue';
import App from './App.vue';
import router from './router';
import { provideApolloClient } from '@vue/apollo-composable';
import { apolloClient } from './apollo';
import './index.css';

provideApolloClient(apolloClient);

createApp(App).use(router).mount('#app');
