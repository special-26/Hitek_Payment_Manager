export default defineNuxtRouteMiddleware(async (to) => {
  const supabase = useSupabaseClient()

  // Allow password recovery links to open
  if (to.path === '/reset-password') {
    return
  }

  const { data: { user } } = await supabase.auth.getUser()

  if (!user && to.path !== '/login') {
    return navigateTo('/login')
  }

  if (user && to.path === '/login') {
    return navigateTo('/')
  }
})