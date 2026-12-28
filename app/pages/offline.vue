
<template>
  <div class="min-h-screen flex items-center justify-center bg-base-200 p-6">
    <div class="card bg-base-100 shadow-xl w-full max-w-md">
      <div class="card-body items-center text-center">
        <div class="text-5xl mb-2">📡</div>

        <h1 class="text-2xl font-bold">
          You're Offline
        </h1>

        <p class="text-base-content/70">
          Internet connection is unavailable.
          Please reconnect to access your service records
          and payment information.
        </p>

        <button
          class="btn btn-error text-white mt-4"
          @click="reloadPage"
        >
          Try Again
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
const reloadPage = () => {
  window.location.reload()
}
</script>
