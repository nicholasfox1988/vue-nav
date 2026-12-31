import { defineStore } from 'pinia'
import type { K1ExcelRow } from '../types/shipData'

export const useK1Store = defineStore('k1', {
  state: () => ({
    excelData: [] as K1ExcelRow[]
  }),
  persist: true
})
