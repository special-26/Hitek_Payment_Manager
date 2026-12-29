<script setup>
  useAppTheme()
  const { $pwa } = useNuxtApp()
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