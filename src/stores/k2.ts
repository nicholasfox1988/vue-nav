import { defineStore } from 'pinia'
import type { ExcelRow } from '../types/shipData'

export const useK2Store = defineStore('k2', {
  state: () => ({
    excelData: [] as ExcelRow[]
  }),
  persist: true
})
