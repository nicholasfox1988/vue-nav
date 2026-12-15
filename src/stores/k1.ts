import { defineStore } from 'pinia'
import type { ExcelRow } from '../types/shipData'

export const useK1Store = defineStore('k1', {
  state: () => ({
    excelData: [] as ExcelRow[]
  }),
  persist: true
})
