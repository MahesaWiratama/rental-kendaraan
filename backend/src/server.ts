import { createApp } from "./app";
import { env } from "./lib/env";

const app = createApp();

app.listen(env.PORT, () => {
  console.log(`Tama Rent API berjalan di http://localhost:${env.PORT}`);
});
