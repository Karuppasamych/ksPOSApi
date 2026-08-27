import Dexie, { type Table } from 'dexie'

export interface OfflineOrder {
  id?: number
  localId: string
  data: any
  synced: boolean
  createdAt: Date
}

export class OfflineDb extends Dexie {
  orders!: Table<OfflineOrder>

  constructor() {
    super('ksPOS')
    this.version(1).stores({ orders: '++id, localId, synced, createdAt' })
  }
}

export const offlineDb = new OfflineDb()

export async function syncOfflineOrders(createOrderFn: (data: any) => Promise<any>) {
  const unsynced = await offlineDb.orders.where('synced').equals(0).toArray()
  for (const order of unsynced) {
    try {
      await createOrderFn(order.data)
      await offlineDb.orders.update(order.id!, { synced: true })
    } catch { /* retry next time */ }
  }
}
