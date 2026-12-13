const express = require("express");
const router = express.Router();
const Conversation = require("../models/conversation");

router.get("/",async(req,res)=>{
    try{
        if(!req.isAuthenticated()){
            return res.status(410).json({
                error: "Please login first"
            })
        }
         if (req.user.role !== "user") {
            return res.status(403).json({
                error: "Only customers can access chat history"
            });
        }
        const conversation = await Conversation.find({
            userId: req.user._id
        })
        .select("title createdAt updatedAt")
        .sort({updatedAt : -1})
        res.json(conversation);
    }catch(error){
        console.error("Chat history error:", error);
        res.status(500).json({
            error: "Unable to fetch chat history"
        });
    }
})
router.get("/:id",async(req,res)=>{
    try{
    if (!req.isAuthenticated()) {
            return res.status(401).json({
                error: "Please login first"
            });
        }

        if (req.user.role !== "user") {
            return res.status(403).json({
                error: "Only customers can access chat history"
            });
        }
      const conversation = await Conversation.findOne({
        _id : req.params.id,
        userId: req.user._id
      })
      if (!conversation) {
            return res.status(404).json({
                error: "Conversation not found"
            });
        }
        res.json(conversation);
    }catch(error){
         console.error("Conversation fetch error:", error);
        res.status(500).json({
            error: "Unable to fetch conversation"
        });
    }
})
module.exports= router;