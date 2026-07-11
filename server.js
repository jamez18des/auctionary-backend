const express = require("express")
const bodyParser = require("body-parser")
const cors = require("cors")

const app = express()

// Middleware
app.use(cors())
app.use(express.json())
app.use(bodyParser.urlencoded({ extended: true }))

// Import routes (ONLY place routes are linked)
require("./app/routes/user.server.routes")(app);
require("./app/routes/item.server.routes")(app);
require("./app/routes/bid.server.routes")(app);
require("./app/routes/question.server.routes")(app);
require("./app/routes/search.server.routes")(app);
// require("./app/routes/bid.server.routes")(app)

// Default route (optional but useful)
app.get("/", (req, res) => {
    res.status(200).send("Auctionary API running")
})

// Start server
const PORT = 3333
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
})
