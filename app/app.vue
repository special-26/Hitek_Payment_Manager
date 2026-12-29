<script setup>
  useAppTheme()
  const { $pwa } = useNuxtApp()

  console.log('PWA status:', $pwa)
</script>

<template>
  <div>
    <NuxtRouteAnnouncer />
    <NuxtPwaManifest />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>