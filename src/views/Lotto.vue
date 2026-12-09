<template>
  <div class="box">
    <input v-model="deleteItem" type="text" placeholder="输入要排除的号码，如 1,2,3">
    <button @click="refreshResults">一夜暴富</button>
    <p>当前排除的数字：{{ deleteItem }}</p>
    <table>
      <thead>
        <tr>
          <th>No1</th>
          <th>No2</th>
          <th>No3</th>
          <th>No4</th>
          <th>No5</th>
          <th>No6</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(result, index) in results" :key="index">
          <td v-for="(number, numberIndex) in result" :key="numberIndex">{{ number }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'

const a=[
  [1,2,3,4,5,6,7,8,9,10],
  [11,12,13,14,15,16,17,18,19,20],
  [21,22,23,24,25,26,27,28,29,30],
  [31,32,33,34,35,36,37,38,39,40]
]
const deleteItem = ref('')
const results = reactive<number[][]>([])

function popNum(shuffled: number[]): number[] {
  const selected: number[] = []

  while (selected.length < 6 && shuffled.length > 0) {
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    console.log('shuffled before shuffle:', shuffled);
    const number = shuffled.pop()
    if (number !== undefined) selected.push(number)
  }

  return selected.sort((a, b) => a - b)
}

function getRandomElements(excludedRange: number[]): number[] {
  const deleteList = deleteItem.value
    .split(/[,，\s]+/)
    .map(Number)
    .filter(number => Number.isInteger(number) && number >= 1 && number <= 40)

  const excluded = new Set([...excludedRange, ...deleteList])
  const pool = Array.from({ length: 40 }, (_, index) => index + 1)
    .filter(number => !excluded.has(number))
  // console.log(pool)
  return popNum(pool)
}

function refreshResults() {
  console.clear()
  results.length = 0

  const ranges = [
    Array.from({ length: 15 }, (_, index) => index + 1),
    Array.from({ length: 15 }, (_, index) => index + 6),
    Array.from({ length: 15 }, (_, index) => index + 11),
    Array.from({ length: 15 }, (_, index) => index + 16),
    Array.from({ length: 15 }, (_, index) => index + 21),
    Array.from({ length: 15 }, (_, index) => index + 26),
    [...a[0],...a[1]],
    [...a[0],...a[2]],
    [...a[0],...a[3]],
    [...a[1],...a[2]],
    [...a[1],...a[3]],
    [...a[2],...a[3]]
  ]

  ranges.forEach(range => {
    const selected = getRandomElements(range)
    if (selected.length === 6) results.push(selected)
  })

  if (results.length === 0) {
    alert('排除的号码太多，请减少后再试！')
  }
}
</script>

<style scoped>
.box {
  background-color: pink;
  border-radius: 10px;
  padding: 16px;
}

input {
  margin-right: 8px;
}

table {
  margin-top: 12px;
  border-collapse: collapse;
}

th,
td {
  min-width: 48px;
  border: 1px solid #999;
  padding: 6px;
  text-align: center;
}
</style>