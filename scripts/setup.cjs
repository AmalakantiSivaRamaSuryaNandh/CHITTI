const fs = require("node:fs");
if (!fs.existsSync(".env"))
  fs.copyFileSync(".env.example", ".env", fs.constants.COPYFILE_EXCL);
if (
  !fs.existsSync("prisma/dev.db") &&
  !process.env.DATABASE_URL &&
  fs.readFileSync(".env", "utf8").includes("file:./dev.db")
)
  fs.closeSync(fs.openSync("prisma/dev.db", "ax"));
