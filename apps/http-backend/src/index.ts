import express from 'express';
import jwt from "jsonwebtoken"
import { middleware } from "./middleware"
import { JWT_SECRET } from "@repo/backend-common/config3"
import {CreateUserSchema} from "@repo/common/types";

const app = express();

app.post("/signup", (req,res) => {

    const data = CreateUserSchema.safeParse(req.body);

    if(!data.success){
        return res.json({
            message:"Incorrect inputs"
        })
    }

    res.json({userId: "123"});

})

app.post("/signin", (req,res) => {

    const userId = req.body.userId;
    const token = jwt.sign({userId}, JWT_SECRET);

    res.json({token});

})

app.post("/room", middleware, (req,res) => {
  
    res.json({roomId: req.body.roomId});

})

app.listen(3001);