<script setup>
  const { getAll: getAllRecords } = useServiceRecords()
  const { getAll: getAllPayments } = usePayments()

  const records = ref([])
  const payments = ref([])
  const loading = ref(true)
  const errorMessage = ref('')

  const formatCurrency = (amount) => {
    return `₹${Number(amount).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`
  }

  const today = new Date().toLocaleDateString('en-CA')

  const totalOutstanding = computed(() => {
    return records.value
      .filter(record => record.record_status === 'active')
      .reduce((total, record) => total + Number(record.balance_amount), 0)
  })

  const overdueAmount = computed(() => {
    return records.value
      .filter(record =>
        record.record_status === 'active' &&
        record.is_overdue &&
        Number(record.balance_amount) > 0
      )
      .reduce((total, record) => total + Number(record.balance_amount), 0)
  })

  const pendingRecords = computed(() => {
    return records.value.filter(record =>
      record.record_status === 'active' &&
      Number(record.balance_amount) > 0
    ).length
  })

  const collectedToday = computed(() => {
    return payments.value
      .filter(payment => payment.payment_date === today)
      .reduce((total, payment) => total + Number(payment.amount), 0)
  })

  const summaryCards = computed(() => [
    {
      title: 'Total Outstanding',
      amount: formatCurrency(totalOutstanding.value),
      description: 'Amount yet to be collected',
      icon: '₹',
      color: 'text-error',
    },
    {
      title: 'Overdue Amount',
      amount: formatCurrency(overdueAmount.value),
      description: 'Past due payments',
      icon: '!',
      color: 'text-warning',
    },
    {
      title: 'Pending Records',
      amount: pendingRecords.value.toLocaleString('en-IN'),
      description: 'Records with outstanding balance',
      icon: '▤',
      color: 'text-info',
    },
    {
      title: 'Collected Today',
      amount: formatCurrency(collectedToday.value),
      description: 'Payments received today',
      icon: '↗',
      color: 'text-success',
    },
  ])

  const loadDashboard = async () => {
    loading.value = true
    errorMessage.value = ''

    try {
      const [recordsData, paymentsData] = await Promise.all([
        getAllRecords(),
        getAllPayments(),
      ])

      records.value = recordsData
      payments.value = paymentsData
    } catch (error) {
      console.error(error)
      errorMessage.value = error.message || 'Unable to load dashboard.'
    } finally {
      loading.value = false
    }
  }

  onMounted(loadDashboard)
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-2xl font-bold">Dashboard</h1>
      <p class="text-base-content/60">
        Overview of your payment collection.
      </p>
    </div>

    <!-- Summary Card Grid -->
    <div class="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      <div
        v-for="card in summaryCards"
        :key="card.title"
        class="card border border-base-300/70 bg-base-100/80 shadow-sm backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
      >
        <div class="card-body gap-2 p-3 sm:p-5">
          <div class="flex items-center justify-between">
            <h2 class="text-sm font-medium text-base-content/60">
              {{ card.title }}
            </h2>

            <span
              class="flex h-9 w-9 items-center justify-center rounded-xl bg-base-200 text-base font-bold"
              :class="card.color"
            >
              {{ card.icon }}
            </span>
          </div>

          <div>
            <p class="text-xl font-bold tracking-tight sm:text-2xl">
              {{ card.amount }}
            </p>
            <p class="mt-1 text-xs text-base-content/50">
              {{ card.description }}
            </p>
          </div>
        </div>
      </div>
    </div>
    <!-- Ends Summary Card Grid -->

    <!-- Pending Payments -->
    <div class="card border border-base-300 bg-base-100 shadow-sm">
      <div class="card-body">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="card-title">Pending Payments</h2>
            <p class="text-sm text-base-content/60">
              Service records with outstanding balances.
            </p>
          </div>

          <NuxtLink to="/service-records" class="btn btn-outline btn-sm">
            View All
          </NuxtLink>
        </div>

        <div class="divider my-1"></div>

        <div v-if="loading" class="py-10 text-center">
          <span class="loading loading-spinner loading-md"></span>
          <p class="mt-2 text-sm text-base-content/60">Loading pending payments...</p>
        </div>

        <div v-else-if="errorMessage" class="alert alert-error">
          {{ errorMessage }}
        </div>

        <div v-else-if="records.filter(record => record.record_status === 'active' && Number(record.balance_amount) > 0).length === 0" class="py-10 text-center">
          <div class="text-4xl">₹</div>
          <h3 class="mt-3 font-semibold">No pending payments</h3>
          <p class="mt-1 text-sm text-base-content/60">
            Outstanding service records will appear here.
          </p>
        </div>

        <div v-else class="overflow-x-auto">
          <table class="table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Vehicle</th>
                <th>Invoice</th>
                <th>Paid</th>
                <th>Balance</th>
                <th>Due Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              <tr
                v-for="record in records.filter(record => record.record_status === 'active' && Number(record.balance_amount) > 0)"
                :key="record.id"
              >
                <td>
                  <div class="font-semibold">{{ record.customer_name }}</div>
                  <div class="text-xs text-base-content/60">{{ record.phone }}</div>
                </td>

                <td class="font-semibold">{{ record.vehicle_number }}</td>

                <td>{{ formatCurrency(record.invoice_amount) }}</td>

                <td class="text-success font-semibold">
                  {{ formatCurrency(record.paid_amount) }}
                </td>

                <td class="font-semibold text-error">
                  {{ formatCurrency(record.balance_amount) }}
                </td>

                <td>{{ record.due_date || '—' }}</td>

                <td>
                  <span
                    class="badge"
                    :class="{
                      'badge-error': record.is_overdue,
                      'badge-warning': !record.is_overdue && record.payment_status === 'partial',
                      'badge-ghost': !record.is_overdue && record.payment_status === 'pending',
                    }"
                  >
                    {{
                      record.is_overdue
                        ? 'Overdue'
                        : record.payment_status === 'partial'
                          ? 'Partial'
                          : 'Pending'
                    }}
                  </span>
                </td>

                <td>
                  <NuxtLink
                    :to="`/service-records/${record.id}`"
                    class="btn btn-ghost btn-sm"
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

    <!-- Recent Collections -->
    <div class="card border border-base-300 bg-base-100 shadow-sm">
      <div class="card-body">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="card-title">Recent Collections</h2>
            <p class="text-sm text-base-content/60">
              Latest payments received.
            </p>
          </div>

          <NuxtLink to="/payments" class="btn btn-outline btn-sm">
            View All
          </NuxtLink>
        </div>

        <div class="divider my-1"></div>

       <div v-if="loading" class="py-10 text-center">
          <span class="loading loading-spinner loading-md"></span>
          <p class="mt-2 text-sm text-base-content/60">Loading collections...</p>
        </div>

        <div v-else-if="payments.length === 0" class="py-10 text-center">
          <div class="text-4xl">↗</div>
          <h3 class="mt-3 font-semibold">No collections yet</h3>
          <p class="mt-1 text-sm text-base-content/60">
            Your recent payment transactions will appear here.
          </p>
        </div>

        <div v-else class="overflow-x-auto">
          <table class="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Customer</th>
                <th>Vehicle</th>
                <th>Method</th>
                <th>Amount</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              <tr
                v-for="payment in payments.slice(0, 5)"
                :key="payment.id"
              >
                <td>{{ payment.payment_date }}</td>

                <td class="font-semibold">
                  {{ payment.service_records?.customer_name || '—' }}
                </td>

                <td>{{ payment.service_records?.vehicle_number || '—' }}</td>

                <td class="capitalize">
                  {{ payment.payment_method.replace('_', ' ') }}
                </td>

                <td class="font-semibold text-success">
                  {{ formatCurrency(payment.amount) }}
                </td>

                <td>
                  <NuxtLink
                    :to="`/service-records/${payment.service_record_id}`"
                    class="btn btn-ghost btn-sm"
                  >
                    View Record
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