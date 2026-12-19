/**
 * Reports unexpected request errors (5xx) to Project Hub.
 *
 * Registered in config/middlewares.ts right after "strapi::errors", so it sees
 * errors thrown by routes, controllers and services before Strapi turns them
 * into a response. It rethrows every error untouched; client errors (4xx such
 * as validation or not found) are not reported.
 */
import type { Context, Next } from "koa";
import { errorEvent, hubConfigured, sendToHub } from "../lib/hub";

export default () => {
  return async (ctx: Context, next: Next) => {
    try {
      await next();
    } catch (err) {
      const status = (err as { status?: number; statusCode?: number })?.status ??
        (err as { statusCode?: number })?.statusCode ??
        500;
      if (status >= 500 && hubConfigured()) {
        sendToHub(
          errorEvent(err, {
            // Path only: the query string can hold search terms or personal data.
            url: ctx.path,
            context: { method: ctx.method, status, route: ctx.state?.route?.path },
          }),
        );
      }
      throw err;
    }
  };
};
