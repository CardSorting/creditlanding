import { AsyncLocalStorage } from 'node:async_hooks';

export interface RequestContext {
  requestId: string;
  method: string;
  path: string;
  userId?: string;
  role?: string;
}

const storage = new AsyncLocalStorage<RequestContext>();

export const requestContext = {
  run: (context: RequestContext, callback: () => void) => storage.run(context, callback),
  get: (): RequestContext | undefined => storage.getStore(),
};

export default requestContext;
