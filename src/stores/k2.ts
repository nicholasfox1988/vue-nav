import { defineStore } from 'pinia'
import type { K2ExcelRow } from '../types/shipData'

export const useK2Store = defineStore('k2', {
  state: () => ({
    excelData: [] as K2ExcelRow[]
  }),
  persist: {
    key: 'k2-storage'
  }
})
