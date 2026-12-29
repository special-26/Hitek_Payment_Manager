<script setup>
    definePageMeta({
        title: 'SMS Logs',
    })

    const { getAll } = useSmsLogs()

    const logs = ref([])
    const loading = ref(true)
    const errorMessage = ref('')

    const selectedStatus = ref('all')
    const searchQuery = ref('')
    const selectedLog = ref(null)

    const filteredLogs = computed(() => {
        return logs.value.filter(log => {
            const matchesStatus =
            selectedStatus.value === 'all' ||
            log.status === selectedStatus.value

            const matchesSearch =
            !searchQuery.value ||
            (log.recipient_phone || '').includes(searchQuery.value.trim())

            return matchesStatus && matchesSearch
        })
    })

    const loadLogs = async () => {
        loading.value = true
        errorMessage.value = ''

        try {
            logs.value = await getAll()
        } catch (error) {
            console.error('SMS logs loading error:', error)
            errorMessage.value = error.message || 'Unable to load SMS logs.'
        } finally {
            loading.value = false
        }
    }

    const statusCounts = computed(() => ({
        pending: logs.value.filter(log => log.status === 'pending').length,
        sent: logs.value.filter(log => log.status === 'sent').length,
        delivered: logs.value.filter(log => log.status === 'delivered').length,
        failed: logs.value.filter(log => log.status === 'failed').length,
    }))

    onMounted(loadLogs)
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
            <h1 class="text-2xl font-bold">SMS Logs</h1>
            <p class="text-base-content/60">
            View payment reminders and daily report messages.
            </p>
        </div>

        <button
            class="btn btn-outline btn-sm"
            :disabled="loading"
            @click="loadLogs"
        >
            <span v-if="loading" class="loading loading-spinner loading-xs"></span>
            <span v-else>↻</span>
            Refresh
        </button>
    </div>

    <div class="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <div class="stat bg-base-100 rounded-box shadow-sm">
        <div class="stat-title">Pending</div>
        <div class="stat-value text-warning">{{ statusCounts.pending }}</div>
      </div>

      <div class="stat bg-base-100 rounded-box shadow-sm">
        <div class="stat-title">Sent</div>
        <div class="stat-value text-success">{{ statusCounts.sent }}</div>
      </div>

      <div class="stat bg-base-100 rounded-box shadow-sm">
        <div class="stat-title">Delivered</div>
        <div class="stat-value text-info">{{ statusCounts.delivered }}</div>
      </div>

      <div class="stat bg-base-100 rounded-box shadow-sm">
        <div class="stat-title">Failed</div>
        <div class="stat-value text-error">{{ statusCounts.failed }}</div>
      </div>
    </div>

    <div class="card bg-base-100 shadow-sm">
      <div class="card-body">
        <h2 class="card-title">Message History</h2>

        <div class="flex flex-wrap items-center justify-between gap-3">
            <p class="text-sm text-base-content/60">
                {{ filteredLogs.length }} messages
            </p>

            <input
                v-model="searchQuery"
                type="tel"
                placeholder="Search phone number..."
                class="input input-bordered input-sm w-full sm:w-64"
            />

            <select
                v-model="selectedStatus"
                class="select select-bordered select-sm w-full sm:w-48"
            >
                <option value="all">All Messages</option>
                <option value="pending">Pending</option>
                <option value="sent">Sent</option>
                <option value="delivered">Delivered</option>
                <option value="failed">Failed</option>
            </select>
        </div>

        <div v-if="loading" class="py-8 text-center">
            <span class="loading loading-spinner loading-md"></span>
            <p class="mt-2 text-sm text-base-content/60">
                Loading SMS history...
            </p>
        </div>

        <div v-else-if="errorMessage" class="alert alert-error">
            {{ errorMessage }}
        </div>

        <div
            v-else-if="logs.length === 0 && selectedStatus === 'all'"
            class="py-8 text-center"
        >
            <p class="text-base-content/60">
                No SMS messages available yet.
            </p>
        </div>

        <div v-else-if="filteredLogs.length === 0" class="py-8 text-center">
            <p class="text-base-content/60">
                No messages found for this status.
            </p>
        </div>

        <div v-else class="overflow-x-auto">
            <table class="table table-zebra">
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Recipient</th>
                        <th>Message Type</th>
                        <th>Status</th>
                        <th>Failure Reason</th>
                        <th>Message</th>
                    </tr>
                </thead>

                <tbody>
                    <tr v-for="log in filteredLogs" :key="log.id">
                        <td class="whitespace-nowrap">
                        {{ new Date(log.created_at).toLocaleString('en-IN') }}
                        </td>

                        <td>{{ log.recipient_phone || '—' }}</td>

                        <td>
                        {{ log.sms_type.replaceAll('_', ' ') }}
                        </td>

                        <td>
                            <span
                                class="badge"
                                :class="{
                                'badge-warning': log.status === 'pending',
                                'badge-success': log.status === 'sent',
                                'badge-info': log.status === 'delivered',
                                'badge-error': log.status === 'failed',
                                }"
                            >
                                {{ log.status }}
                            </span>
                        </td>

                        <td class="min-w-48 max-w-xs whitespace-normal">
                            <span v-if="log.status === 'failed'">
                                {{ log.failure_reason || 'Reason not available' }}
                            </span>
                            <span v-else class="text-base-content/40">—</span>
                        </td>

                        <td>
                            <button
                                class="btn btn-ghost btn-xs"
                                @click="selectedLog = log"
                            >
                                View Details
                            </button>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>

      </div>
    </div>
  </div>

    <!-- Message Details PopUp -->
    <div v-if="selectedLog" class="modal modal-open">
        <div class="modal-box max-w-2xl p-0">
            <div class="flex justify-between items-center p-3 bg-gray-100 border-b border-gray-200">
                <h3 class="text-lg font-bold">Message Details</h3>
                <button class="btn btn-circle text-red-600" @click="selectedLog = null">
                    x
                </button>
            </div>

            <div class="space-y-3 divide-y divide-gray-200  ">
                <div class="p-3">
                    <p class="text-sm text-base-content/60">Recipient</p>
                    <p class="font-medium">{{ selectedLog.recipient_phone }}</p>
                </div>

                <div class="p-3">
                    <p class="text-sm text-base-content/60">Message Type</p>
                    <p class="font-medium">
                    {{ selectedLog.sms_type.replaceAll('_', ' ') }}
                    </p>
                </div>

                <div class="p-3">
                    <p class="text-sm text-base-content/60">Status</p>
                    <p class="font-medium">{{ selectedLog.status }}</p>
                </div>

                <div class="p-3">
                    <p class="text-sm text-base-content/60">Full Message</p>
                    <p class="whitespace-pre-wrap">{{ selectedLog.message }}</p>
                </div>

                <div v-if="selectedLog.failure_reason" class="p-3">
                    <p class="text-sm text-base-content/60">Failure Reason</p>
                    <p class="text-error">{{ selectedLog.failure_reason }}</p>
                </div>

                <div class="p-3">
                    <p class="text-sm text-base-content/60">Created At</p>
                    <p>{{ new Date(selectedLog.created_at).toLocaleString('en-IN') }}</p>
                </div>
            </div>

        </div>

        <div class="modal-backdrop bg-black/40"></div>
    </div>
    
</template>