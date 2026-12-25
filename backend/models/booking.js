const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  labourId: { type: mongoose.Schema.Types.ObjectId, ref: "Labour", required: true, index: true },
  category:{
     type: String,
        required: true,
        trim: true,
        lowercase: true,
        minlength: 2,
        maxlength: 50
  },
  status: {
    type: String,
    enum: ["pending", "accepted","rejected","on_the_way","arrived", "work_started", "completed", "cancelled"],
    default: "pending"
  },
  scheduledAt:{
     type: Date,
    required: true
  },
    durationHours: {
        type: Number,
        required: true,
        min: 1,
        max: 8
    },

    endAt: {
        type: Date,
        required: true
    }
}, { timestamps: true });
bookingSchema.index({ userId: 1, scheduledAt: 1 });
bookingSchema.index({ labourId: 1, scheduledAt: 1 });
module.exports = mongoose.model("Booking", bookingSchema);