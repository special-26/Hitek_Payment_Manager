
<script setup>

import {
  LayoutDashboard,
  ClipboardList,
  CreditCard,
  BarChart3,
  MessageSquareText,
  Settings,
  LogOut,
  Monitor,
  Sun,
  Moon,
  Download,
} from 'lucide-vue-next'


const route = useRoute()
const { logout } = useAuth()

const { preference, setTheme } = useAppTheme()

const pwa = useNuxtApp().$pwa

const canInstallApp = computed(() => {
  return Boolean(
    pwa?.showInstallPrompt &&
    !pwa?.isPWAInstalled
  )
})

const installApp = async () => {
  await pwa?.install?.()
}

const themeIcon = computed(() => {
  if (preference.value === 'light') return Sun
  if (preference.value === 'dark') return Moon
  return Monitor
})

const navigation = [
  { label: 'Dashboard', path: '/', icon: LayoutDashboard },
  { label: 'Service Records', path: '/service-records', icon: ClipboardList },
  { label: 'Payments', path: '/payments', icon: CreditCard },
  { label: 'Reports', path: '/reports', icon: BarChart3 },
  { label: 'SMS Logs', path: '/sms-logs', icon: MessageSquareText },
  { label: 'Settings', path: '/settings', icon: Settings },
]

const isAuthPage = computed(() =>
  ['/login', '/forgot-password', '/reset-password'].includes(route.path)
)

const isActive = (path) => {
  if (path === '/') return route.path === '/'
  return route.path === path || route.path.startsWith(path + '/')
}

const pageTitle = computed(() => {
  return navigation.find(item => isActive(item.path))?.label || 'Dashboard'
})
</script>

<template>
  <!-- Authentication pages -->
  <div v-if="isAuthPage" class="min-h-screen bg-base-200 text-base-content">
    <slot />
  </div>

  <!-- Main application -->
  <div v-else class="min-h-screen bg-base-200 text-base-content">

    <div class="flex min-h-screen">

      <!-- Desktop Sidebar -->
      <aside class="hidden lg:flex lg:w-[260px] lg:flex-col bg-base-100 border-r border-base-300 fixed inset-y-0 left-0 z-40">

        <!-- Brand -->
        <div class="px-7 py-7 border-b border-base-300">
          <div class="flex items-center gap-3">
            <div class="w-11 h-11 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-red-500/20 transition-transform duration-200 hover:scale-105">
              <span class="text-white text-xl font-black">₹</span>
            </div>

            <div>
              <h1 class="text-lg font-extrabold tracking-tight text-base-content">
                HITEK
              </h1>
              <p class="text-xs text-base-content/60 font-medium">
                Payment Manager
              </p>
            </div>
          </div>
        </div>

        <!-- Navigation -->
        <div class="px-5 pt-7">
          <p class="text-[10px] uppercase tracking-[0.16em] font-bold text-base-content/50 px-3 mb-4">
            Workspace
          </p>

          <nav class="space-y-1.5">
            <NuxtLink
              v-for="item in navigation"
              :key="item.path"
              :to="item.path"
              class="group flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 hover:translate-x-1"
              :class="isActive(item.path)
                ? 'bg-primary/10 text-primary font-semibold'
                : 'text-base-content/65 hover:bg-base-200 hover:text-base-content'"
            >
              <component
                :is="item.icon"
                :size="20"
                :stroke-width="1.8"
                class="shrink-0"
              />

              <span class="text-sm">
                {{ item.label }}
              </span>

              <span
                v-if="isActive(item.path)"
                class="ml-auto w-1.5 h-1.5 rounded-full bg-[#DC2626]"
              ></span>
            </NuxtLink>
          </nav>
        </div>

        <!-- Sidebar Footer -->
        <div class="mt-auto p-5">
          <!-- <div class="rounded-2xl bg-base-200 p-4 border border-base-300">
            <p class="text-sm font-bold text-base-content">
              Hitek Automobiles
            </p>
            <p class="text-xs text-base-content/60 mt-1">
              Payment Management System
            </p>
          </div> -->

          <button
            v-if="canInstallApp"
            @click="installApp"
            class="my-3 w-full flex items-center justify-center gap-2 rounded-xl bg-primary text-primary-content px-4 py-3 text-sm font-semibold shadow-sm hover:opacity-90 transition"
          >
            <Download :size="18" />
            Install Hitek App
          </button>

          <div class="flex-none flex items-center gap-2">
            <div class="flex items-center justify-center w-9 h-9 rounded-xl bg-base-200 text-base-content/70">
              <component
                :is="themeIcon"
                :size="18"
                :stroke-width="1.8"
              />
            </div>
            <select
              class="select select-bordered select-sm w-full rounded-xl bg-base-100 border-base-300 text-base-content font-medium focus:border-primary"
              :value="preference"
              aria-label="Choose theme"
              @change="setTheme($event.target.value)"
            >
              <option value="system">System theme</option>
              <option value="light">Light theme</option>
              <option value="dark">Dark theme</option>
            </select>

            <button
              class="lg:hidden flex items-center justify-center w-10 h-10 rounded-xl text-base-content/60 hover:bg-error/10 hover:text-error transition-all duration-200"
              @click="logout"
            >
              Logout
            </button>
          </div>
        </div>
      </aside>

      <!-- Main Content Area -->
      <div class="flex-1 min-w-0 lg:ml-[260px]">

        <!-- Header -->
        <header class="sticky top-0 z-30 h-[72px] bg-base-100/90 backdrop-blur-xl border-b border-base-300 px-4 sm:px-6 lg:px-9 flex items-center justify-between">

          <div>
            <div class="flex items-center gap-2 lg:hidden mb-0.5">
              <div class="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-sm shadow-red-500/20">
                <span class="text-white font-black">H</span>
              </div>
              <span class="font-extrabold tracking-tight text-base-content">
                HITEK
              </span>
            </div>

            <h2 class="hidden lg:block text-lg font-bold text-base-content">
              {{ pageTitle }}
            </h2>

            <p class="hidden sm:block text-xs text-base-content/60">
              Payment Management System
            </p>
          </div>

          <!-- Mobile Header Controls -->
          <div class="flex lg:hidden items-center gap-2">
            <!-- App Install Button -->
            <button
              v-if="canInstallApp"
              @click="installApp"
              class="flex items-center justify-center w-10 h-10 rounded-xl bg-primary text-primary-content"
              aria-label="Install Hitek Payments"
            >
              <Download :size="19" />
            </button>

            <div class="flex items-center gap-1 rounded-xl border border-base-300 bg-base-100 px-2">
              <component
                :is="themeIcon"
                :size="16"
                class="text-base-content/60"
              />

              <select
                class="select select-ghost select-sm w-[105px] px-1 text-xs font-medium"
                :value="preference"
                aria-label="Choose theme"
                @change="setTheme($event.target.value)"
              >
                <option value="system">System</option>
                <option value="light">Light</option>
                <option value="dark">Dark</option>
              </select>
            </div>

            <button
              @click="logout"
              class="flex items-center justify-center w-10 h-10 rounded-xl text-base-content/60 hover:bg-error/10 hover:text-error transition-all duration-200"
              aria-label="Logout"
            >
              <LogOut :size="20" :stroke-width="1.8" />
            </button>
          </div>

          <!-- Desktop Owner Information -->

          <div class="hidden lg:flex items-center gap-3">
            <div class="text-right">
              <p class="text-sm font-semibold text-base-content">
                Hitek Owner
              </p>
              <p class="text-xs text-base-content/60">
                Administrator
              </p>
            </div>

            <div class="w-10 h-10 rounded-full bg-[#FEF0F0] text-[#DC2626] flex items-center justify-center font-bold">
              H
            </div>
          </div>
        </header>

        <!-- Page Content -->
        <main class="p-4 sm:p-6 lg:p-9 pb-28 lg:pb-9 max-w-[1600px] mx-auto">
          <slot />
        </main>
      </div>
    </div>

    <!-- Mobile Bottom Navigation -->
    <nav class="lg:hidden fixed bottom-0 inset-x-0 z-50 bg-base-100/95 backdrop-blur-xl border-t border-base-300 px-2 pt-2 pb-[max(8px,env(safe-area-inset-bottom))]">

      <div class="grid grid-cols-5 gap-1">
        <NuxtLink
          v-for="item in navigation.filter(item => item.path !== '/sms-logs')"
          :key="item.path"
          :to="item.path"
          class="flex flex-col items-center justify-center gap-1 py-2 rounded-xl transition-all duration-200"
          :class="isActive(item.path)
            ? 'text-primary'
            : 'text-base-content/50 hover:text-base-content'"
        >
          <span
            class="w-10 h-7 flex items-center justify-center rounded-xl transition"
            :class="isActive(item.path) ? 'bg-primary/10' : ''"
          >
            <component
              :is="item.icon"
              :size="20"
              :stroke-width="1.8"
            />
          </span>

          <span
            class="text-[10px] font-semibold"
            :class="isActive(item.path) ? 'text-primary' : ''"
          >
            {{ item.label === 'Service Records' ? 'Records' : item.label }}
          </span>
        </NuxtLink>
      </div>
    </nav>

  </div>
</template>
