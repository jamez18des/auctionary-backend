const users = require ("../controller/user.server.controller" );

module.exports = function (app) {

    app.route ("/user")
    .post( users.create_account);

    app.route ( "/login")
    .post(users.login);
    
    app.route ( "/logout")
    .post(users.logout);
};
