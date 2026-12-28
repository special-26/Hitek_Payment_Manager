export const useServiceRecords = () => {
  const supabase = useSupabaseClient()

  const create = async (record: {
    customer_name: string
    phone: string
    email?: string | null
    vehicle_number: string
    vehicle_make_model?: string | null
    service_name: string
    service_date: string
    invoice_amount: number
    due_date?: string | null
    notes?: string | null
  }) => {
    const { data: { user }, error: userError } = await supabase.auth.getUser()

    if (userError || !user) {
      throw new Error('You must be logged in to create a service record.')
    }

    const { data, error } = await supabase
      .from('service_records')
      .insert({
        ...record,
        owner_id: user.id,
        record_status: 'active',
      })
      .select()
      .single()

    if (error) throw error

    return data
  }

  // fetch all owners details
  const getAll = async () => {
    const { data, error } = await supabase
      .from('service_records_with_payments')
      .select('*')
      .order('service_date', { ascending: false })

    if (error) throw error

    return data
  }

  // Search By Vehicle
  const searchByVehicle = async (vehicleNumber: string) => {
    const { data, error } = await supabase
      .from('service_records')
      .select(`
        id,
        customer_name,
        phone,
        email,
        vehicle_number,
        vehicle_make_model,
        service_date
      `)
      .ilike('vehicle_number', vehicleNumber.trim())
      .eq('record_status', 'active')
      .order('service_date', { ascending: false })

    if (error) throw error

    return data
  }

  const getById = async (id: string) => {
    const { data, error } = await supabase
      .from('service_records_with_payments')
      .select('*')
      .eq('id', id)
      .single()

    if (error) throw error

    return data
  }

  return {
    create,
    getAll,
    searchByVehicle,
    getById
  }
}