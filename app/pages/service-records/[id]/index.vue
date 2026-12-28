<script setup>
const route = useRoute()
const { getById } = useServiceRecords()

const { getByServiceRecord } = usePayments()

const payments = ref([])
const loadingPayments = ref(false)

const record = ref(null)
const loading = ref(true)
const errorMessage = ref('')

const loadRecord = async () => {
  loading.value = true
  errorMessage.value = ''

  try {
    record.value = await getById(route.params.id)
  } catch (error) {
    console.error(error)
    errorMessage.value = error.message || 'Unable to load service record.'
  } finally {
    loading.value = false
  }
}

const loadPayments = async () => {
  loadingPayments.value = true

  try {
    payments.value = await getByServiceRecord(route.params.id)
  } catch (error) {
    console.error(error)
  } finally {
    loadingPayments.value = false
  }
}

onMounted(async () => {
  await loadRecord()
  await loadPayments()
})

</script>

<template>
<div class="space-y-6">
    <div>
      <NuxtLink to="/service-records" class="btn btn-ghost btn-sm">
        ← Back to Service Records
      </NuxtLink>

      <h1 class="mt-3 text-2xl font-bold">Service Record Details</h1>
      <p class="text-base-content/60">
        View service information and payment status.
      </p>
    </div>

    <div v-if="loading" class="py-12 text-center">
      <span class="loading loading-spinner loading-lg text-primary"></span>
      <p class="mt-3 text-sm text-base-content/60">Loading record...</p>
    </div>

    <div v-else-if="errorMessage" class="alert alert-error">
      {{ errorMessage }}
    </div>

    <template v-else-if="record">
        <!-- Payment Summary -->
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div class="card border border-base-300 bg-base-100 shadow-sm">
            <div class="card-body">
                <p class="text-sm text-base-content/60">Invoice Amount</p>
                <p class="text-2xl font-bold">
                ₹{{ Number(record.invoice_amount).toLocaleString('en-IN') }}
                </p>
            </div>
            </div>

            <div class="card border border-base-300 bg-base-100 shadow-sm">
            <div class="card-body">
                <p class="text-sm text-base-content/60">Total Paid</p>
                <p class="text-2xl font-bold text-success">
                ₹{{ Number(record.paid_amount).toLocaleString('en-IN') }}
                </p>
            </div>
            </div>

            <div class="card border border-base-300 bg-base-100 shadow-sm">
            <div class="card-body">
                <p class="text-sm text-base-content/60">Outstanding Balance</p>
                <p class="text-2xl font-bold text-error">
                ₹{{ Number(record.balance_amount).toLocaleString('en-IN') }}
                </p>
            </div>
            </div>
        </div>

        <!-- Customer and Vehicle Details -->
        <div class="card border border-base-300 bg-base-100 shadow-sm">
            <div class="card-body">
            <h2 class="card-title">Customer & Vehicle Details</h2>

            <div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                <p class="text-xs text-base-content/60">Customer Name</p>
                <p class="font-semibold">{{ record.customer_name }}</p>
                </div>

                <div>
                <p class="text-xs text-base-content/60">Phone Number</p>
                <p class="font-semibold">{{ record.phone }}</p>
                </div>

                <div>
                <p class="text-xs text-base-content/60">Email</p>
                <p class="font-semibold">{{ record.email || '—' }}</p>
                </div>

                <div>
                <p class="text-xs text-base-content/60">Vehicle Number</p>
                <p class="font-semibold">{{ record.vehicle_number }}</p>
                </div>

                <div>
                <p class="text-xs text-base-content/60">Vehicle Model</p>
                <p class="font-semibold">{{ record.vehicle_make_model || '—' }}</p>
                </div>
            </div>
            </div>
        </div>

        <!-- Service Details -->
        <div class="card border border-base-300 bg-base-100 shadow-sm">
            <div class="card-body">
            <h2 class="card-title">Service Details</h2>

            <div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                <p class="text-xs text-base-content/60">Service Name</p>
                <p class="font-semibold">{{ record.service_name }}</p>
                </div>

                <div>
                <p class="text-xs text-base-content/60">Service Date</p>
                <p class="font-semibold">{{ record.service_date }}</p>
                </div>

                <div>
                <p class="text-xs text-base-content/60">Due Date</p>
                <p class="font-semibold">{{ record.due_date || '—' }}</p>
                </div>

                <div>
                <p class="text-xs text-base-content/60">Payment Status</p>
                <span class="badge badge-outline mt-1">
                    {{ record.payment_status }}
                </span>
                </div>
            </div>

            <div v-if="record.notes" class="mt-3">
                <p class="text-xs text-base-content/60">Notes</p>
                <p>{{ record.notes }}</p>
            </div>
            </div>
        </div>

        <!-- Payment History -->
        <div class="card border border-base-300 bg-base-100 shadow-sm">
            <div class="card-body">
                <div class="flex flex-wrap items-center justify-between gap-3">
                    <h2 class="card-title">Payment History</h2>
                    <span class="badge badge-ghost">
                        {{ payments.length }} Transactions
                    </span>
                </div>

                <div v-if="loadingPayments" class="py-6 text-center">
                    <span class="loading loading-spinner loading-md"></span>
                </div>

                <div v-else-if="payments.length === 0" class="py-8 text-center">
                    <p class="text-base-content/60">No payments recorded yet.</p>
                </div>

                <div v-else class="overflow-x-auto">
                    <table class="table">
                        <thead>
                            <tr>
                                <th>Payment Date</th>
                                <th>Method</th>
                                <th>Amount</th>
                                <th>Notes</th>
                            </tr>
                        </thead>

                        <tbody>
                            <tr v-for="payment in payments" :key="payment.id">
                                <td>{{ payment.payment_date }}</td>
                                <td class="capitalize">
                                {{ payment.payment_method.replace('_', ' ') }}
                                </td>
                                <td class="font-semibold">
                                ₹{{ Number(payment.amount).toLocaleString('en-IN') }}
                                </td>
                                <td>{{ payment.notes || '—' }}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>

        <!-- Actions -->
        <div class="flex flex-wrap justify-end gap-3">
            <NuxtLink
                :to="`/service-records/${route.params.id}/payments/create`"
                class="btn btn-primary"
            >
                + Record Payment
            </NuxtLink>
        </div>
    </template>
</div>
</template>