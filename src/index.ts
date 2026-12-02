import { OpenAPIHono } from "@hono/zod-openapi";
import { worksRoutes } from "./routes/works";
import { rootRoutes } from "./routes/root";

const app = new OpenAPIHono();

app.route("/", rootRoutes);
app.route("/", worksRoutes);

export default app;
