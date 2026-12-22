import { QueryClient, useQuery } from '@tanstack/react-query';
import api from './api';

export const createQueryClient = (options) =>
  new QueryClient({ defaultOptions: { queries: { staleTime: 30_000, retry: 1, ...options } } });

export const queryClient = createQueryClient();

const fetchPath = async ({ queryKey: [path, params], signal }) => (await api.get(path, { params, signal })).data;

// Reads one API path. The path is the cache key, so every screen that asks for
// the same thing shares one answer.
export const useApi = (path, { params, ...options } = {}) =>
  useQuery({ queryKey: params ? [path, params] : [path], queryFn: fetchPath, ...options });

// Marks answers as out of date; the ones on screen are fetched again.
export const refresh = (client, ...paths) =>
  Promise.all(paths.map((path) => client.invalidateQueries({ queryKey: [path] })));
