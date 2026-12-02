import { OpenAPIHono } from "@hono/zod-openapi";
import { worksRoutes } from "./routes/works";

const app = new OpenAPIHono();

app.get("/", (c) => {
  return c.text("Hello Hono!");
});

app.route("/", worksRoutes);

export default app;
