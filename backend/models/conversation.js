const mongoose = require("mongoose");

const conversationschema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    title: {
        type: String,
        default: "New Chat"
    },
    messages: [
        {
            role: {
                type: String,
                enum: ["user", "ai"],
                required: true
            },
            text: {
                type: String,
                required: true
            },
            category: {
                type: String,
                default: null
            },
            createdAt: {
                type: Date,
                default: Date.now
            }
        }
    ]
}, {
    timestamps: true
});
module.exports = mongoose.model("Conversation",conversationschema);