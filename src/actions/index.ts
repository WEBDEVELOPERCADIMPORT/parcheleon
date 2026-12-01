// src/actions/index.ts
import { searchStores } from './stores/searchStores.action';
import { submitInquiry } from './distributors/submitInquiry.action';

export const server = {
  stores: {
    searchStores,
  },
  distributors: {
    submitInquiry,
  },
};
