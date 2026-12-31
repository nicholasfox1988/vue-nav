<template>
  <div class="page">
    <div class="box1">
      <button @click="back">← 返回主页</button>
      <input type="file" accept=".xlsx,.xls,.csv" @change="handleFileChange" />
      <br />
      <br />
      <p class="search-count">{{ searchPxResult }}</p>
      <input
        v-model="searchPx"
        type="text"
        class="search"
        placeholder="输入 PX 号码查询"
        autocomplete="off"
        @keyup.enter="searchByPx"
      />
      <div class="delivery-summary">
        <span>C：{{ deliveryCounts.C }}</span>
        <span>S：{{ deliveryCounts.S }}</span>
        <span>K：{{ deliveryCounts.K }}</span>
      </div>
      <p v-if="errorText" class="error">{{ errorText }}</p>
    </div>

    <div class="table-container">
      <table>
        <thead>
          <tr>
            <th>px</th>
            <th><button @dblclick="showAll" @click="hideSelectedRows">O</button></th>
            <th>name</th>
            <th>pic</th>
            <th>fo</th>
            <th>delivery</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(row, index) in excelData"
            :key="`${row.fo}-${row.name}-${index}`"
            :class="{ 'row-checked': row.tick }"
            v-show="!row.hide"
          >
            <td>{{ row.px }}</td>
            <td><input v-model="row.tick" type="checkbox" /></td>
            <td>{{ row.name }}</td>
            <td>{{ row.pic }}</td>
            <td>{{ row.fo }}</td>
            <td>{{ row.delivery }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { storeToRefs } from 'pinia'
import * as XLSX from 'xlsx'
import { useRouter } from 'vue-router'
import { useK2Store } from '../stores/k2'
import type { K2ExcelRow } from '../types/shipData'

const router = useRouter()
const k2Store = useK2Store()
const { excelData } = storeToRefs(k2Store)
const searchPx = ref('')
const searchPxResult = ref('请输入 PX 号码')
const errorText = ref('')

const deliveryCounts = computed(() => {
  const counts = { C: 0, S: 0, K: 0 }
  excelData.value.forEach((row) => {
    const delivery = row.delivery.trim().toUpperCase()
    if (delivery === 'C' || delivery === 'S' || delivery === 'K') {
      counts[delivery] += row.pic
    }
  })
  return counts
})

const back = (): void => {
  router.push('/')
}

const hideSelectedRows = (): void => {
  excelData.value.forEach((row) => {
    row.hide = row.tick
  })
}

const showAll = (): void => {
  excelData.value.forEach((row) => {
    row.hide = false
  })
}

const searchByPx = (): void => {
  const px = searchPx.value.trim().toLowerCase()
  if (!px) {
    searchPxResult.value = '请输入 PX 号码'
    return
  }

  const matches = excelData.value.filter((row) => row.px.trim().toLowerCase() === px)

  searchPxResult.value = matches.length
    ? matches.map((row) => `${row.px} — ${row.delivery} — ${row.name} — ${row.pic} — ${row.fo}`).join('；')
    : `PX「${searchPx.value.trim()}」：找不到`
  searchPx.value = ''
}

const toText = (value: unknown): string => {
  return value === null || value === undefined ? '' : String(value).trim()
}

const handleFileChange = async (event: Event): Promise<void> => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]
  errorText.value = ''

  if (!file) return

  try {
    const workbook = XLSX.read(await file.arrayBuffer(), { type: 'array' })
    const sheetName = workbook.SheetNames.includes('Summary')
      ? 'Summary'
      : workbook.SheetNames[0]
    const sheet = sheetName ? workbook.Sheets[sheetName] : undefined

    if (!sheet) {
      throw new Error('文件中没有可读取的工作表')
    }

    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' })
    const processedRows: K2ExcelRow[] = rows
      .map((row) => {
        const fo = toText(row.fo)
        const name = toText(row.name)
        const pic = Number(row.pieces) || 0
        if (!fo && !name) return null

        return {
          px: fo.slice(-3),
          name,
          pic,
          fo,
          delivery: toText(row['delivery type']),
          tick: false,
          hide: false,
        }
      })
      .filter((row): row is K2ExcelRow => row !== null)
      .sort((a, b) => {
        const deliveryOrder: Record<string, number> = { C: 0, S: 1, K: 2 }
        const deliveryA = a.delivery.trim().toUpperCase()
        const deliveryB = b.delivery.trim().toUpperCase()
        const orderA = deliveryOrder[deliveryA] ?? 3
        const orderB = deliveryOrder[deliveryB] ?? 3

        if (orderA !== orderB) return orderA - orderB
        if (orderA === 3 && deliveryA !== deliveryB) {
          return deliveryA.localeCompare(deliveryB)
        }
        return a.pic - b.pic
      })

    excelData.value = processedRows
    searchPxResult.value = '请输入 PX 号码'
  } catch (error) {
    errorText.value = error instanceof Error ? error.message : '读取 Excel 文件失败'
  } finally {
    target.value = ''
  }
}
</script>

<style scoped>
.page {
  padding: 12px;
}
.box1 {
  background-color: pink;
  border: 3px solid green;
  border-radius: 10px;
  margin: 5px;
  padding: 12px;
}
.search {
  width: 100%;
  max-width: 300px;
  padding: 8px 10px;
  margin: 8px;
  box-sizing: border-box;
}
.search-count {
  margin-left: 8px;
}
.delivery-summary {
  display: flex;
  gap: 12px;
  margin-top: 8px;
  font-weight: 600;
}
.error {
  color: #b91c1c;
}
.table-container {
  height: 580px;
  overflow-y: auto;
  position: relative;
  margin: 5px;
  background-color: rgb(192, 255, 243);
  border: 3px solid green;
  border-radius: 10px;
}
table {
  border-collapse: collapse;
  width: 100%;
}
th {
  position: sticky;
  top: 0;
  background-color: aqua;
  padding: 8px;
  z-index: 1;
}
td {
  background-color: blanchedalmond;
  padding: 8px;
}
tr.row-checked td {
  color: #777;
  opacity: 0.6;
  text-decoration: line-through;
}
</style>