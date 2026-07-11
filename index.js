const express = require("express");
const app = express();
const PORT = 3000;

app.get("/", (req, res) => {
  res.send("Server running ✅");
  app.get("/test", (req, res) => res.json({ message: "API working!" }));

});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});

