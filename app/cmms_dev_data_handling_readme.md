# CMMS Frontend Developer Documentation

## Overview
This project implements an **offline-first Computerized Maintenance Management System (CMMS)** built using **Next.js App Router**, **React Query**, and **Dexie (IndexedDB)**. It provides reliable data access, caching, offline editing, synchronization, and optional encryption for field technicians and administrators.

---

## Architecture

### Core Layers
| Layer | Purpose |
|--------|----------|
| React Query | Client-side state management and caching |
| IndexedDB (Dexie) | Persistent offline data storage |
| Dexie-Encrypted (optional) | Local data encryption using derived keys |
| Mutation Queue | Handles offline create/update/delete actions |
| Prefetch + Hydration | Server-side data prefetch and client rehydration |
| Conflict Resolver | Manages update conflicts between client and server |
| Sync Manager | Detects connectivity, auto-syncs queued data |

### Data Flow
```
User Action → React Query → Mutation Hook →
  ├─ Online: API call → Server → Sync Success
  └─ Offline: Add to Dexie Queue → Auto-sync when Online
```

---

## File Structure
```
/lib
 ├─ react-query.ts               # QueryClient setup
 ├─ persist-react-query.ts       # IndexedDB persistence
 ├─ offline-db.ts                # Dexie DB for offline queue
 ├─ crypto-utils.ts              # PBKDF2 key derivation
 ├─ conflictResolver.ts          # Conflict resolution logic
 ├─ ReactQueryProvider.tsx       # Provider wrapper
 ├─ HydrateClient.tsx            # React Query hydration bridge

/hooks
 ├─ useAssets.ts                 # Asset hooks
 ├─ useParts.ts                  # Part hooks
 ├─ useWorkOrders.ts             # Work order hooks
 ├─ useUsers.ts                  # User hooks
 ├─ useMutationQueue.ts          # Offline mutation queue logic
 ├─ useOfflineSync.ts            # Connectivity + auto sync

/components
 ├─ SyncManager.tsx              # SyncStatus + SyncNowButton
 ├─ SyncStatus.tsx               # Online/offline + pending info
 ├─ SyncNowButton.tsx            # Manual sync trigger

/app
 ├─ layout.tsx                   # Root layout
 ├─ dashboard/layout.tsx         # Prefetch + hydration
 ├─ (auth)/login/actions.ts      # Login + key derivation
 ├─ (auth)/logout/actions.ts     # Secure logout + DB wipe
```

---

## Setup

### Prerequisites
- Node.js >= 18
- npm or yarn
- Backend CMMS API endpoints configured in `apiClient.ts`

### Installation
```
npm install
```

### Development
```
npm run dev
```

### Production Build
```
npm run build && npm start
```

---

## React Query & Hydration

- Data is **prefetched on the server** using React Query.
- Serialized with `dehydrate(queryClient)`.
- Rehydrated on the client with `<HydrateClient />`.

```tsx
export default async function DashboardLayout({ children }) {
  await prefetchEntities(["assets", "parts", "work-orders", "users"]);
  const dehydratedState = dehydrate(queryClient);

  return (
    <ReactQueryProvider>
      <HydrateClient state={dehydratedState}>
        <SyncManager />
        {children}
      </HydrateClient>
    </ReactQueryProvider>
  );
}
```

---

## Offline Support

### Features
- Cached data via IndexedDB (Dexie)
- Offline creation and updates
- Auto-sync when online
- Conflict resolution on sync
- Optional encryption per user

### Offline Mutation Flow
```
User performs CRUD action →
  ├─ Online: Execute API call immediately
  └─ Offline: Add to Dexie queue

On reconnect → Sync Manager runs →
  - Replay queued mutations
  - Resolve conflicts
  - Update server and local cache
```

---

## Encryption and Security

### Key Derivation
A per-user encryption key is derived from login credentials using PBKDF2 (WebCrypto API):
```ts
const passphrase = await deriveEncryptionKey(password, user.salt);
await enableDbEncryption(passphrase);
```
- The key is **never stored**.
- IndexedDB data is encrypted using `dexie-encrypted`.
- On logout, the DB is deleted.

### Logout Cleanup
```ts
await offlineDB.delete();
sessionStorage.clear();
```

---

## Mutation Queue

| Function | Description |
|-----------|-------------|
| `addToQueue()` | Adds a local mutation when offline |
| `syncQueue()` | Attempts to sync queued mutations when online |
| `clearQueue()` | Clears all queued actions |
| `pendingCount` | Number of unsynced actions |
| `lastSyncedAt` | Timestamp of last successful sync |

Each mutation record:
```
{
  id: number,
  entity: "asset" | "part" | "work-order" | "user",
  action: "create" | "update" | "delete",
  payload: object,
  timestamp: number,
  synced: boolean
}
```

---

## Conflict Resolution

Supported policies:
- **lastWriteWins** (default): Latest timestamp prevails.
- **clientWins**: Always apply local data.
- **serverWins**: Always apply server data.

Set via:
```ts
const { syncQueue } = useMutationQueue({ conflictPolicy: "clientWins" });
```

---

## Sync Manager

- Listens to browser `online` / `offline` events.
- Runs `syncQueue()` when reconnecting.
- Invalidate queries to refresh latest data.

UI components:
```tsx
<SyncStatus />      // Displays online/offline + pending count
<SyncNowButton />   // Manual trigger for immediate sync
```

---

## Debugging & Maintenance

| Command | Purpose |
|----------|----------|
| `localStorage.clear()` | Clear cached React Query data |
| `await offlineDB.mutations.toArray()` | Inspect local mutation queue |
| `navigator.onLine` | Check connectivity status |
| `queryClient.clear()` | Reset all React Query cache |

---

## Security Guidelines
- Always clear IndexedDB on logout.
- Use a strong password policy.
- Never store plaintext passphrases.
- Use per-user salts from the server for key derivation.
- Restrict sensitive data stored offline (use field-level encryption if needed).

---

## Recommended Enhancements
- Manual merge UI for conflict resolution.
- Failed mutation viewer for admin retry.
- Service Worker for full PWA offline shell.
- Server-side data version tracking.

---

## Summary
| Capability | Status |
|-------------|---------|
| Online CRUD | Ready |
| Offline Cache | Ready |
| Offline Mutations | Ready |
| Auto Sync | Ready |
| Manual Sync | Ready |
| Encryption | Optional / Ready |
| Conflict Resolution | Ready |
| Prefetch + Hydration | Ready |
| Toast Feedback | Integrated |
| Modular Hook Design | Complete |

---

## Developer Quickstart
1. Install dependencies: `npm install`
2. Configure API base URL in `apiClient.ts`
3. Run development: `npm run dev`
4. Login and enable encryption (auto-setup on login)
5. Test offline flows and synchronization
6. Build for production: `npm run build && npm start`

---

## Author Notes
This CMMS frontend is designed to provide real-world reliability in industrial and field conditions, enabling maintenance operations to continue seamlessly regardless of connectivity status.

---

**End of Developer Documentation**