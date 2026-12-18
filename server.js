import { app, ready } from "./app.js";

const port = Number(process.env.PORT || 3000);
try {
  await ready();
  app.listen(port, () => console.log("Campus Cart ready on port " + port));
} catch (error) {
  console.error(
    "Database connection failed. Check MONGODB_URI, network access and database permissions.",
    error.name,
    error.code || "",
  );
  process.exitCode = 1;
  process.exit(1);
}
