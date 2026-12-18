// Vercel may pass the original URL or the rewrite destination to this function.
import { app } from "../app.js";
export default function handler(req, res) {
  const url = new URL(req.url, "http://localhost");
  if (url.pathname === "/api/market") {
    const route = url.searchParams.get("route") || "";
    if (!/^[a-z]+(?:\/[a-z0-9-]+){0,2}$/i.test(route)) {
      res.statusCode = 404;
      return res.end();
    }
    req.url = "/api/" + route;
  }
  return app(req, res);
}
