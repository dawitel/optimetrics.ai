import { app } from "./server";
import { logger } from "@seo-analyzer/logging";

const port = process.env.API_PORT || 3000;

app.listen(port, () => {
  logger.info(`API server running on port ${port}`);
});
