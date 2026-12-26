<script setup>
import { ref, computed, onMounted } from 'vue'
import { useInventoryStore } from '../stores/inventory'

const inventoryStore = useInventoryStore()

const ingredients = computed(() => inventoryStore.ingredients)
const loadError = ref('')
const submitting = ref(false)

const restockForm = ref({
  ingredient: '',
  amount: 0
})

async function load() {
  try {
    await inventoryStore.fetchIngredients()
    loadError.value = ''
  } catch (error) {
    loadError.value = error.message
  }
}

onMounted(load)

async function restock() {
  const { ingredient, amount } = restockForm.value
  if (!ingredient || !Number.isInteger(amount) || amount <= 0) {
    alert('Please select an ingredient and enter a valid amount.')
    return
  }
  submitting.value = true
  try {
    await inventoryStore.restock(ingredient, amount)
    restockForm.value.amount = 0
    alert('Restock successful!')
  } catch (error) {
    if (error.status === 0) {
      // 不確定是否已補貨，重新讀取讓使用者依實際庫存判斷
      await load()
      alert('Cannot confirm the restock. Check the current stock before trying again.')
    } else {
      alert(error.message)
    }
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="container mx-auto px-4 py-8">
    <h1 class="text-3xl font-bold mb-6">Inventory Management</h1>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
      <div>
        <h2 class="text-2xl font-semibold mb-4">Current Stock</h2>
        <p v-if="loadError" role="alert" class="text-red-600">{{ loadError }}</p>
        <ul class="space-y-2">
          <li
            v-for="ingredient in ingredients"
            :key="ingredient.id"
            class="flex justify-between items-center"
          >
            <span>{{ ingredient.name }}</span>
            <span>{{ ingredient.amount }} {{ ingredient.goodsUnit }}</span>
          </li>
        </ul>
      </div>

      <div>
        <h2 class="text-2xl font-semibold mb-4">Restock Ingredients</h2>
        <form @submit.prevent="restock" class="space-y-4">
          <div>
            <label for="ingredient" class="block mb-2">Ingredient:</label>
            <select
              v-model="restockForm.ingredient"
              id="ingredient"
              class="w-full p-2 border rounded"
            >
              <option v-for="ingredient in ingredients" :key="ingredient.id" :value="ingredient.id">
                {{ ingredient.name }}
              </option>
            </select>
          </div>
          <div>
            <label for="amount" class="block mb-2">Amount:</label>
            <input
              v-model.number="restockForm.amount"
              type="number"
              id="amount"
              class="w-full p-2 border rounded"
            />
          </div>
          <button
            type="submit"
            :disabled="submitting"
            class="bg-green-500 hover:bg-green-700 disabled:bg-gray-400 text-white font-bold py-2 px-4 rounded"
          >
            Restock
          </button>
        </form>
      </div>
    </div>
  </div>
</template>
