// Type declarations for firebase/database modular SDK
declare module 'firebase/database' {
  export interface DataSnapshot {
    exists(): boolean;
    val(): any;
  }

  export interface Unsubscribe {
    (): void;
  }

  export function ref(database: any, path?: string): any;
  export function onValue(
    query: any,
    callback: (snapshot: DataSnapshot) => void,
    cancelCallback?: (error: Error) => void,
  ): Unsubscribe;
  export function get(query: any): Promise<DataSnapshot>;
  export function set(ref: any, value: any): Promise<void>;
  export function update(ref: any, updates: Record<string, any>): Promise<void>;
  export function remove(ref: any): Promise<void>;
  export function onDisconnect(ref: any): any;
  export function getDatabase(app?: any, url?: string): any;
}
