
import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'

import AppLayout from '../layouts/AppLayout.vue'
import LoginView from '../views/LoginView.vue'
import DashboardView from '../views/DashboardView.vue'
import TransactionsView from '../views/TransactionsView.vue'
import GoalsView from '../views/GoalsView.vue'
import BudgetView from '../views/BudgetView.vue'
import SettingsView from '../views/SettingsView.vue'

const router = createRouter({
  history: createWebHistory(),

  routes: [
    {
      path: '/login',
      component: LoginView,
      meta: { guest: true }
    },

    {
      path: '/',
      component: AppLayout,
      meta: { auth: true },

      children: [
        {
          path: '',
          component: DashboardView
        },
        {
          path: 'transactions',
          component: TransactionsView
        },
        {
          path: 'goals',
          component: GoalsView
        },
        {
          path: 'goals/:id',
          name: 'GoalDetails',
          component: () => import('../views/GoalDetailsView.vue')
        },
        {
          path: 'budget',
          component: BudgetView
        },
        {
          path: 'settings',
          component: SettingsView
        }
      ]
    },

    {
      path: '/:pathMatch(.*)*',
      redirect: '/'
    }
  ]
})

router.beforeEach(async (to) => {
  const auth = useAuthStore()

  if (auth.token && !auth.user) {
    await auth.loadMe()
  }

  if (to.meta.auth && !auth.isAuthenticated) {
    return '/login'
  }

  if (to.meta.guest && auth.isAuthenticated) {
    return '/'
  }
})

export default router
