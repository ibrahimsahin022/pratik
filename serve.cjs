const fs = require("fs");
require("http")
  .createServer((req, res) => {
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.end(fs.readFileSync("dist/index.html"));
  })
  .listen(47821, "127.0.0.1", () => console.log("http://127.0.0.1:47821/"));
