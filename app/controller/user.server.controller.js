const User = require ("../models/user.model");
const create_account = ( req,res) => {
    const user = req.body;
        User.addNewUser (user, (err,id) => {
            if (err) {
                console.error (err) ;
                return res.sendStatus (400);
            }
            res.status (201).json( { user_id: id});

        });
    };

// console.log ("Request body : " , req.body);
// res.status (201).json ({ message: "user created", body: req.body});
//    return res.sendStatus (500);
// };

//login

const login = (req,res) => {
const email = req.body.email;
const password = req.body.password;

if (!email || !password ) return res.sendStatus(400);

User.authenticateUser (email, password, ( err, user_id) => {

    if (err === 401) return  res.sendStatus(401) ;
    if (err) return res.sendStatus(500);

     User.setToken (user_id , (err,token ) =>{
        if (err) return res.sendStatus(500);
        res.status (200).json ({user_id ,  token});
     });
});
   
};



//logout 

const logout = ( req,res) => {

    const token = req.header ( "X autheraztion ");

    if (!token ) {

        PaymentRequestUpdateEvent.sendStatus(401);
    
    }
    User.removeToken ( token , (err) => {
        if ( err) {
            console.error(err);
            return res.sendStatus (500);


        }
        res.sendStatus(200);
    });

};




module.exports = {
    create_account: create_account,
    login:login,
    logout:logout
};