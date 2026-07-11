const UserModel = require("../models/user.server.model");

// exports.isAuthenticated = function (req, res, next) {
//     const token = req.header("x-authorization");

//     UserModel.getIDFromToken(token, (err, id) => {
//         if (err || !id) {
//             return res.sendStatus(401);
//         }

//         req.user_id = id;
//         next();
//     });
// };


exports.isAuthenticated = function (req, res, next) {

    console.log ("HEADERS:", req.headers);
    const token = req.header("X-Authorization");
    console.log ("TOKEN:" ,token);

    UserModel.getIDFromToken(token, (err, id) => {
        console.log("TOKEN LOOOKUP RESULT:", err,id);
        if (err || !id) {
            return res.sendStatus(401);
        }
        req.user_id = id;
        next();
    });
};