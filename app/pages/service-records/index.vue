<script setup>
  const { getAll } = useServiceRecords()

  const records = ref([])
  const loading = ref(true)
  const errorMessage = ref('')

  const searchQuery = ref('')
  const statusFilter = ref('all')

  const loadRecords = async () => {
    loading.value = true
    errorMessage.value = ''

    try {
      records.value = await getAll()
    } catch (error) {
      console.error(error)
      errorMessage.value = error.message || 'Unable to load service records.'
    } finally {
      loading.value = false
    }
  }

  onMounted(loadRecords)

  const filteredRecords = computed(() => {
    let result = records.value

    const query = searchQuery.value.trim().toLowerCase()

    if (query) {
      result = result.filter(record =>
        record.customer_name?.toLowerCase().includes(query) ||
        record.phone?.includes(query) ||
        record.vehicle_number?.toLowerCase().includes(query) ||
        record.vehicle_make_model?.toLowerCase().includes(query)
      )
    }

    if (statusFilter.value === 'cancelled') {
      result = result.filter(record => record.record_status === 'cancelled')
    } else if (statusFilter.value === 'overdue') {
      result = result.filter(record =>
        record.record_status === 'active' &&
        record.payment_status !== 'paid' &&
        record.is_overdue
      )
    } else if (statusFilter.value !== 'all') {
      result = result.filter(record =>
        record.record_status === 'active' &&
        record.payment_status === statusFilter.value
      )
    }

    return result
  })
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="text-2xl font-bold">Service Records</h1>
        <p class="text-base-content/60">
          Manage customer vehicles and outstanding service payments.
        </p>
      </div>

      <NuxtLink to="/service-records/create" class="btn btn-primary">
        + Add Service Record
      </NuxtLink>
    </div>

    <div class="card border border-base-300 bg-base-100 shadow-sm">
      <div class="card-body gap-4">
        <div class="flex flex-col gap-3 sm:flex-row">
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search vehicle number, customer or phone..."
            class="input input-bordered w-full"
          />

          <select
            v-model="statusFilter"
            class="select select-bordered w-full sm:w-52"
          >
            <option value="all">All Records</option>
            <option value="pending">Pending</option>
            <option value="partial">Partially Paid</option>
            <option value="paid">Paid</option>
            <option value="overdue">Overdue</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        <div v-if="loading" class="py-12 text-center">
          <span class="loading loading-spinner loading-lg text-primary"></span>
          <p class="mt-3 text-sm text-base-content/60">Loading service records...</p>
        </div>

        <div v-else-if="errorMessage" class="alert alert-error">
          {{ errorMessage }}
        </div>

        <div v-else-if="filteredRecords.length === 0" class="py-12 text-center">
          <div class="text-4xl">▤</div>
          <h3 class="mt-3 font-semibold">No service records yet</h3>
          <p class="mt-1 text-sm text-base-content/60">
            Add your first service record to get started.
          </p>
        </div>

        <div v-else class="overflow-x-auto">
          <table class="table table-zebra">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Vehicle</th>
                <th>Service</th>
                <th>Service Date</th>
                <th>Invoice</th>
                <th>Paid</th>
                <th>Balance</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              <tr v-for="record in filteredRecords" :key="record.id">
                <td>
                  <div class="font-semibold">{{ record.customer_name }}</div>
                  <div class="text-xs text-base-content/60">{{ record.phone }}</div>
                </td>

                <td>
                  <div class="font-semibold">{{ record.vehicle_number }}</div>
                  <div class="text-xs text-base-content/60">
                    {{ record.vehicle_make_model || '—' }}
                  </div>
                </td>

                <td>{{ record.service_name }}</td>

                <td>{{ record.service_date }}</td>

                <td>₹{{ Number(record.invoice_amount).toLocaleString('en-IN') }}</td>

                <td>₹{{ Number(record.paid_amount).toLocaleString('en-IN') }}</td>

                <td class="font-semibold">
                  ₹{{ Number(record.balance_amount).toLocaleString('en-IN') }}
                </td>

                <td>
                  <span
                    class="badge"
                    :class="{
                      'badge-success': record.payment_status === 'paid',
                      'badge-warning': record.payment_status === 'partial',
                      'badge-error': record.payment_status === 'pending' && record.is_overdue,
                      'badge-ghost': record.payment_status === 'pending' && !record.is_overdue,
                    }"
                  >
                    {{ record.is_overdue && record.payment_status !== 'paid'
                      ? 'Overdue'
                      : record.payment_status }}
                  </span>
                </td>
                <td>
                  <NuxtLink
                    :to="`/service-records/${record.id}`"
                    class="btn btn-sm btn-outline btn-primary"
                  >
                    View Details
                  </NuxtLink>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

      </div>
    </div>
  </div>
</template>