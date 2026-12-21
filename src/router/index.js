import { createRouter, createWebHashHistory } from 'vue-router'
import Home from '../views/Home.vue'
import Profile from '../views/Profile.vue'
import Chat from '../views/Chat.vue'
import Detail from '../views/Detail.vue'

const routes = [
  {
    path: '/',
    name: 'home',
    component: Home,
  },
  {
    path: '/profile',
    name: 'profile',
    component: Profile,
  },  {
    path: '/chat',
    name: 'chat',
    component: Chat,
  },
  {
    path: '/detail',
    name: 'Detail',
    component: Detail,
  },
]

// Hash history keeps deep links working on static hosts such as GitHub Pages.
const router = createRouter({
  history: createWebHashHistory(),
  routes,
})

export default router
