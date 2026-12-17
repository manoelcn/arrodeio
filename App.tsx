import React from 'react';
import { ArrodeioApp } from './src/ArrodeioApp';
import { createAsyncStorageKeyValueStore } from './src/boundaries/asyncStorageKeyValueStore';

const productionStore = createAsyncStorageKeyValueStore();

export default function App() {
  return <ArrodeioApp store={productionStore} />;
}
