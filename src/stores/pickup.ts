import { defineStore } from 'pinia'
import type { ExcelRow } from '../types/yunData'

export const usePickupStore = defineStore('pickup', {
  state: () => ({
    excelData: [] as ExcelRow[],
    holdText: 'Hold:'
  }),
  persist: true
})
