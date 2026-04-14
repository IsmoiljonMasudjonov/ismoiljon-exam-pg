import fastify from "fastify";
import fastifyCors from "@fastify/cors";
import argon2 from "argon2";
import { query } from "./utils/pg.js";
import { USER, USERS, EMAIL, SIGNUP, USERNAME } from "./db/index.js";

const app = fastify();

await app.register( fastifyCors );



app.get("/users", async (req, res) => {
    let { user_id = "no_UserId", page = 1, count = 10 } = req.query;

    if (user_id === "no_UserId"){
        return res.status(400).send({message: "You can not enter!"});
    }

    page = parseInt(page) || 1;
    count = parseInt(count) || 10; 

    if ( (await query(USER, user_id)).length === 0){
        return res.status(400).send({message: "You can not enter!"});
    }

    if ( (await query(USER, user_id))[0].is_admin === false){
        return res.status(400).send({message: "You can not enter!"});
    }

    res.status(200);
    const users = await query(USERS, page, count );

    return {
        users
    }

});



app.post("/signup", async (req, res) => {
    let {email, password, username, is_admin = false } = req.body;
    
    if (email===undefined || password===undefined || username===undefined){
        return res.status(401).send({message: `Error! You do not enter all informations!`});
    }
    email = email.toLowerCase();

    if ( (await query(EMAIL, email)).length > 0){
        return res.status(401).send({message: `${email} - email already exists`});
    }

    if ( (await query(USERNAME, username)).length > 0 ){
        return res.status(401).send({message: `${username} - username already exists`});
    }

    query(SIGNUP, email, (await argon2.hash(password)), username, is_admin);

    return {
        username,
        email,
        is_admin
    }

});



app.post("/login", async (req, res) => {
    let {email, password} = req.body;

    if (email===undefined || password===undefined){
        return res.status(401).send({message: `Error! You do not enter all informations!`});
    }
    email = email.toLowerCase();

    if ( (await query(EMAIL, email)).length === 0 ){
        return res.status(401).send({message: `${email} - email is not exists!`});
    }

    const user = await query(EMAIL, email); 

    if ( !await argon2.verify(((await query(EMAIL, email))[0].password), password)){
        return res.status(401).send({message: `${password} - password is incorrect!`});
    }
    
    res.status(201);
    return {
        id: user[0].id,
        username: user[0].username,
        email,
        is_admin: user[0].is_admin
    }

});



app.listen( { port: process.env.BACKEND_PORT }, () => {
    console.log("Server runing on port 3000");
});