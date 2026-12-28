export const useSettings = () => {
  const supabase = useSupabaseClient()

  const getProfile = async () => {
    const { data: { user }, error: userError } =
      await supabase.auth.getUser()

    if (userError || !user) {
      throw new Error('You must be logged in.')
    }

    const { data, error } = await supabase
      .from('app_settings')
      .select('*')
      .eq('owner_id', user.id)
      .maybeSingle()

    if (error) throw error

    return data
  }

  const saveProfile = async (profile: {
    owner_name: string
    owner_phone: string
    owner_email: string
  }) => {
    const { data: { user }, error: userError } =
      await supabase.auth.getUser()

    if (userError || !user) {
      throw new Error('You must be logged in.')
    }

    const { data, error } = await supabase
      .from('app_settings')
      .upsert(
        {
          owner_id: user.id,
          ...profile,
        },
        { onConflict: 'owner_id' }
      )
      .select()
      .single()

    if (error) throw error

    return data
  }

  const savePaymentDetails = async (payment: {
    upi_id: string
    payee_name: string
    payment_instructions: string
  }) => {
    const { data: { user }, error: userError } =
      await supabase.auth.getUser()

    if (userError || !user) {
      throw new Error('You must be logged in.')
    }

    const { data, error } = await supabase
      .from('app_settings')
      .upsert(
        {
          owner_id: user.id,
          ...payment,
        },
        { onConflict: 'owner_id' }
      )
      .select()
      .single()

    if (error) throw error

    return data
  }

  const saveReminderSettings = async (settings: {
    automatic_reminders_enabled: boolean
    reminder_time: string
    reminder_intervals: number[]
  }) => {
    const { data: { user }, error: userError } =
      await supabase.auth.getUser()

    if (userError || !user) {
      throw new Error('You must be logged in.')
    }

    const { data, error } = await supabase
      .from('app_settings')
      .upsert(
        {
          owner_id: user.id,
          ...settings,
        },
        { onConflict: 'owner_id' }
      )
      .select()
      .single()

    if (error) throw error

    return data
  }

  const saveDailyReportSettings = async (settings: {
    daily_report_enabled: boolean
    daily_report_time: string
  }) => {
    const { data: { user }, error: userError } =
      await supabase.auth.getUser()

    if (userError || !user) {
      throw new Error('You must be logged in.')
    }

    const { data, error } = await supabase
      .from('app_settings')
      .upsert(
        {
          owner_id: user.id,
          ...settings,
        },
        { onConflict: 'owner_id' }
      )
      .select()
      .single()

    if (error) throw error

    return data
  }

  const saveBackupSettings = async (settings: {
    backup_enabled: boolean
    backup_day: number
    backup_time: string
  }) => {
    const { data: { user }, error: userError } =
      await supabase.auth.getUser()

    if (userError || !user) {
      throw new Error('You must be logged in.')
    }

    const { data, error } = await supabase
      .from('app_settings')
      .upsert(
        {
          owner_id: user.id,
          ...settings,
        },
        { onConflict: 'owner_id' }
      )
      .select()
      .single()

    if (error) throw error

    return data
  }

  return {
    getProfile,
    saveProfile,
    savePaymentDetails,
    saveReminderSettings,
    saveDailyReportSettings,
    saveBackupSettings
  }
}

