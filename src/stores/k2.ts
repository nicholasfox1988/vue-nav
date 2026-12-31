import { defineStore } from 'pinia'
import type { K1ExcelRow } from '../types/shipData'

export const useK2Store = defineStore('k2', {
  state: () => ({
    excelData: [] as K1ExcelRow[]
  }),
  persist: true
})
