<script setup lang="ts">
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { ref } from 'vue'
import * as XLSX from 'xlsx'
import { usePickupStore } from '../stores/pickup'

const router = useRouter()
const pickupStore = usePickupStore()
const { excelData } = storeToRefs(pickupStore)
const searchName = ref('')
const searchCountText = ref('未搜索')

const back = (): void => {
  router.push('/')
}

const hideSelectedRows = (): void => {
  excelData.value.forEach((element) => {
    element.hide = element.tick
  })
}

const showAll = (): void => {
  excelData.value.forEach((element) => {
    element.hide = false
  })
}

const handleFileChange = async (event: Event): Promise<void> => {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]

  if (!file) {
    return
  }

  const arrayBuffer = await file.arrayBuffer()
  const workbook = XLSX.read(arrayBuffer)
  const firstSheetName = workbook.SheetNames[0]
  const sheet = workbook.Sheets[firstSheetName]

  if (!sheet) {
    return
  }
  const sheetRows = XLSX.utils.sheet_to_json(sheet)
  // console.log(sheetRows)
  const holdRows=sheetRows.filter((row: any) => row.hold===true || row.account_no.includes('AION'))
  .sort((a: any, b: any) => a.account_no.localeCompare(b.account_no))
  // console.log(holdRows)
  pickupStore.holdText = 'Hold:' + holdRows.map((row: any) => row.name).join(',')
  const midData = sheetRows.map((row: any) => {
    return{
      name:row.name,
      pic:row.pieces,
      fo:row.fo,
      no:row.account_no,
      delivery:row['delivery type'],
      tick:false,
      hide:false
    }
  })
  .filter(row=>row.delivery.toUpperCase()==='K')
  .sort((a,b)=>a.pic-b.pic)
  pickupStore.excelData = midData
}

const searchPackageCount = (): void => {
  const name = searchName.value.trim()
  if (!name) {
    searchCountText.value = '请输入名字'
    return
  }

  const totalCount = excelData.value.reduce((sum, row) => {
    return row.name === name ? sum + (Number(row.pic) || 0) : sum
  }, 0)

  if (totalCount !== 0) {
    searchCountText.value = `《${name}》：${totalCount}`
  } else {
    searchCountText.value = `《${name}》：找不到`
  }

  searchName.value = ''
}
</script>

<template>
  <div class="page">
    <div class="box1">
      <button @click="back">← 返回主页</button>
      <input type="file" accept=".xlsx,.xls,.csv" @change="handleFileChange" />
      <p id="p">{{ pickupStore.holdText }}</p>
    </div>
    <div class="table-container">
      <table id="dataTable">
        <thead>
          <tr>
            <th>
              <button @dblclick="showAll" @click="hideSelectedRows">O</button>
            </th>
            <th>
              <input
                v-model="searchName"
                type="text"
                class="search"
                placeholder="搜索..."
                @keyup.enter="searchPackageCount"
              />
            </th>
            <th>pic</th>
            <th><span class="searchCount">{{ searchCountText }}</span></th>
            <th>no</th>
          </tr>
        </thead>
        <tbody id="tableBody">
          <tr
            v-for="row in excelData"
            :key="row.fo + row.name"
            :class="{ 'row-checked': row.tick }"
            v-show="!row.hide"
          >
            <td><input v-model="row.tick" type="checkbox" /></td>
            <td>{{ row.name }}</td>
            <td>{{ row.pic }}</td>
            <td>{{ row.fo }}</td>
            <td>{{ row.no }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.search {
  width: 40px;
  padding: 4px;
  box-sizing: border-box;
}
.page{
  margin: 5vh 0%;
  padding: 0;
}
.table-container {
  height: 580px; /* 必须设置容器高度 */
  overflow-y: auto;
  position: relative;
  margin: 0%;
}

table {
  border-collapse: collapse;
  width: 100%;
  table-layout: fixed;
  max-width: 800px;
  margin: 20px 0;
}
th:nth-child(2),
td:nth-child(2) {
  width: 100px;
  max-width: 100px;
  white-space: normal;
  overflow-wrap: anywhere;
}
th {
  position: sticky;
  top: 0;
  background-color: aqua;
  padding: 8px;
  z-index: 1;
}
tr.row-checked td {
  color: #777;
  opacity: 0.6;
  text-decoration: line-through;
}
td {
  background-color: blanchedalmond;
  padding: 8px;
}
</style>