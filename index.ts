import * as dotenv from "dotenv";
dotenv.config();

import { runHogiScheduledJob } from "./jobs/hogiScheduledJob";

(async () => {
  await runHogiScheduledJob();
})();
