import type { IncomingMessage, ServerResponse } from 'node:http';

export function stivoraApiMiddleware(
  req: IncomingMessage,
  res: ServerResponse,
  next?: () => void
): Promise<void>;
