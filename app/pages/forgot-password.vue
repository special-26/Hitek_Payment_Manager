
<script setup>
definePageMeta({
  layout: false,
})
const supabase = useSupabaseClient()

const email = ref('')
const loading = ref(false)
const message = ref('')
const errorMessage = ref('')

const resetPassword = async () => {
  loading.value = true
  message.value = ''
  errorMessage.value = ''

  try {
    const { error } = await supabase.auth.resetPasswordForEmail(
      email.value.trim(),
      {
        redirectTo: `${window.location.origin}/reset-password`,
      }
    )

    if (error) throw error

    message.value = 'Password reset link sent. Please check your email.'
  } catch (error) {
    errorMessage.value = error.message || 'Unable to send reset link.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-base-200 p-4">
    <div class="card w-full max-w-md bg-base-100 shadow-xl">
      <div class="card-body">
        <h1 class="text-2xl font-bold text-center">Forgot Password?</h1>
        <p class="text-center text-base-content/60 mb-4">
          Enter your registered email address.
        </p>

        <form @submit.prevent="resetPassword" class="space-y-4">
          <input
            v-model="email"
            type="email"
            placeholder="Owner email address"
            class="input input-bordered w-full"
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
            {{ loading ? 'Sending...' : 'Send Reset Link' }}
          </button>
        </form>

        <NuxtLink to="/login" class="link text-center mt-3">
          Back to Login
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
