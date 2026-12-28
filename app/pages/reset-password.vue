
<script setup>
definePageMeta({
  layout: false,
})
const supabase = useSupabaseClient()

const password = ref('')
const confirmPassword = ref('')
const loading = ref(false)
const message = ref('')
const errorMessage = ref('')

const updatePassword = async () => {
  message.value = ''
  errorMessage.value = ''

  if (password.value.length < 8) {
    errorMessage.value = 'Password must be at least 8 characters.'
    return
  }

  if (password.value !== confirmPassword.value) {
    errorMessage.value = 'Passwords do not match.'
    return
  }

  loading.value = true

  try {
    const { error } = await supabase.auth.updateUser({
      password: password.value,
    })

    if (error) throw error

    message.value = 'Password updated successfully.'

    await supabase.auth.signOut()
    await navigateTo('/login')
  } catch (error) {
    errorMessage.value = error.message || 'Unable to update password.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-base-200 p-4">
    <div class="card w-full max-w-md bg-base-100 shadow-xl">
      <div class="card-body">
        <h1 class="text-2xl font-bold text-center">Reset Password</h1>
        <p class="text-center text-base-content/60 mb-4">
          Enter your new password.
        </p>

        <form @submit.prevent="updatePassword" class="space-y-4">
          <input
            v-model="password"
            type="password"
            placeholder="New password"
            class="input input-bordered w-full"
            autocomplete="new-password"
            required
          />

          <input
            v-model="confirmPassword"
            type="password"
            placeholder="Confirm new password"
            class="input input-bordered w-full"
            autocomplete="new-password"
            required
          />

          <div v-if="message" class="alert alert-success text-sm">
            {{ message }}
          </div>

          <div v-if="errorMessage" class="alert alert-error text-sm">
            {{ errorMessage }}
          </div>

          <button
            type="submit"
            class="btn btn-primary w-full"
            :disabled="loading"
          >
            {{ loading ? 'Updating...' : 'Update Password' }}
          </button>
        </form>
      </div>
    </div>
  </div>
</template>
