
<script setup>
definePageMeta({
  layout: false,
})

const supabase = useSupabaseClient()

const email = ref('hitekautomobiles.com@gmail.com')
const password = ref('7087080859')
const loading = ref(false)
const errorMessage = ref('')

const login = async () => {
  errorMessage.value = ''
  loading.value = true

  try {
    const { error } = await supabase.auth.signInWithPassword({
      email: email.value.trim(),
      password: password.value,
    })

    if (error) throw error

    await navigateTo('/')
  } catch (error) {
    errorMessage.value = error.message || 'Login failed.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-base-200 p-4">
    <div class="card w-full max-w-md bg-base-100 shadow-xl">
      <div class="card-body">
        <h1 class="text-2xl font-bold text-center">Hitek Payment Manager</h1>
        <p class="text-center text-base-content/60 mb-4">
          Owner Login
        </p>

        <form @submit.prevent="login" class="space-y-4">
          <div>
            <label class="label">
              <span class="label-text font-medium">Email Address</span>
            </label>
            <input
              v-model="email"
              type="email"
              placeholder="owner@example.com"
              class="input input-bordered w-full"
              autocomplete="username"
              required
            />
          </div>

          <div>
            <label class="label">
              <span class="label-text font-medium">Password</span>
            </label>
            <input
              v-model="password"
              type="password"
              placeholder="Enter your password"
              class="input input-bordered w-full"
              autocomplete="current-password"
              required
            />
          </div>

          <div v-if="errorMessage" class="alert alert-error text-sm">
            {{ errorMessage }}
          </div>

            <div class="text-right">
                <NuxtLink
                    to="/forgot-password"
                    class="link link-primary text-sm"
                >
                    Forgot Password?
                </NuxtLink>
            </div>

          <button
            type="submit"
            class="btn btn-primary w-full"
            :disabled="loading"
          >
            {{ loading ? 'Signing in...' : 'Sign In' }}
          </button>
        </form>
      </div>
    </div>
  </div>
</template>
