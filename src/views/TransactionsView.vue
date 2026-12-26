<script setup>
import { ref, watch } from 'vue'
import { useTransactionsStore } from '@/stores/transactions'
import TransactionList from '@/components/TransactionList.vue'

const transactionsStore = useTransactionsStore()
const dateFilter = ref('')
const nextPage = ref(1)
const loading = ref(false)
const loadError = ref('')

async function load(page) {
  loading.value = true
  loadError.value = ''
  const date = dateFilter.value
  try {
    await transactionsStore.fetchTransactions({ date, page })
    if (date === dateFilter.value) nextPage.value = page + 1
  } catch (error) {
    if (date === dateFilter.value) loadError.value = error.message
  } finally {
    if (date === dateFilter.value) loading.value = false
  }
}

watch(
  dateFilter,
  () => {
    transactionsStore.clear()
    load(1)
  },
  { immediate: true }
)
</script>

<template>
  <div class="container mx-auto px-4 py-8">
    <h1 class="text-3xl font-bold mb-6">Transactions</h1>
    <div class="mb-4">
      <label for="dateFilter" class="block text-sm font-medium text-gray-700"
        >Filter by date:</label
      >
      <input
        type="date"
        id="dateFilter"
        v-model="dateFilter"
        class="p-2 mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-300 focus:ring focus:ring-indigo-200 focus:ring-opacity-50"
      />
    </div>
    <p v-if="loadError" role="alert" class="text-red-600">{{ loadError }}</p>
    <TransactionList
      v-if="!loadError || transactionsStore.transactions.length > 0"
      :transactions="transactionsStore.transactions"
      :total="transactionsStore.total"
      :loading="loading"
      @load-more="load(nextPage)"
    />
  </div>
</template>
