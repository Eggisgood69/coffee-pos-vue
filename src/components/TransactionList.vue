<script setup>
import TransactionItem from './TransactionItem.vue'

defineProps(['transactions', 'total', 'loading'])
defineEmits(['load-more'])
</script>

<template>
  <div>
    <h2 class="text-2xl font-bold mb-4">Transaction History</h2>
    <div class="flex justify-end mb-2">
      <div class="font-bold mr-4">Total Orders: {{ total }}</div>
    </div>
    <div v-if="transactions.length === 0" class="text-gray-500">
      {{ loading ? 'Loading...' : 'No transactions yet.' }}
    </div>
    <TransactionItem
      v-for="transaction in transactions"
      :key="transaction.id"
      :transaction="transaction"
    />
    <button
      v-if="transactions.length < total"
      @click="$emit('load-more')"
      :disabled="loading"
      class="bg-blue-500 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold py-2 px-4 rounded"
    >
      Load more
    </button>
  </div>
</template>
