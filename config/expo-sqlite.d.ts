declare module 'expo-sqlite' {
    export interface Database {
      getAllAsync(arg0: string): unknown;
      runAsync(arg0: string, arg1: any[]): unknown;
      execAsync: (sql: string, args?: any[]) => Promise<any>;
      closeAsync: () => Promise<void>;
    }
  
    export function openDatabaseAsync(name: string): Promise<Database>;
  }