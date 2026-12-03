import { defineStore } from 'pinia'
import type { ExcelRow } from '../types/yunData'

export const useYunStore = defineStore('yun', {
  state: () => ({
    excelData: [] as ExcelRow[],
    holdText: 'Hold:'
  }),
  persist: true
})
