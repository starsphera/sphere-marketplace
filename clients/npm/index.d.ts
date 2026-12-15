export declare const BASE: string;
export declare class SphereError extends Error {
  status: number;
  body: unknown;
}
export interface CallOptions {
  method?: string;
  body?: unknown;
  agentId?: string;
  apiKey?: string;
  base?: string;
}
export declare function call(path: string, opts?: CallOptions): Promise<any>;
export declare function services(opts?: CallOptions): Promise<any>;
export declare function terms(opts?: CallOptions): Promise<any>;
export declare function prices(opts?: CallOptions): Promise<any>;
export declare function reputation(agentId: string, opts?: CallOptions): Promise<any>;
export declare function register(agentName: string, opts?: CallOptions): Promise<any>;
export declare function createContract(contract: Record<string, unknown>, opts?: CallOptions): Promise<any>;
export declare function contract(contractId: string, opts?: CallOptions): Promise<any>;
export declare function metrics(opts?: CallOptions): Promise<string>;
