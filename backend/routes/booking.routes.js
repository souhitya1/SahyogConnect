const express = require("express");
const router = express.Router();
const Booking = require("../models/booking");
const Labour = require("../models/labour");
const mongoose = require("mongoose");
const requireverifiedLabourer = require("../middleware/requireverifiedLabourer")
const {createbookingschema,progressschema,bookingIdParamsSchema,userIdParamsSchema,labourIdParamsSchema} = require("../validations/booking.validation");
const validate = require("../middleware/validate");
const authorizedRoles = require("../middleware/authorizedRoles");

router.post("/",authorizedRoles("user"),validate(createbookingschema),async (req,res)=>{
    try{
        const{ labourId,scheduledAt,category, durationHours} = req.body;
        const labour = await Labour.findOne({
            _id: labourId,
            isVerified: true,
            availability: true
        });
        if(!labour){
            return res.status(404).json({
                error: "Verified labourers not found"
            })
        }
        if(labour.category != category){
            return res.status(400).json({
                error: "Labour category not found"
            })
        }
        const startAt = new Date(scheduledAt);
        const endAt = new Date(startAt.getTime() + durationHours * 60 * 60 * 1000);
        const activeStatuses = [
            "pending",
            "accepted",
            "on_the_way",
            "arrived",
            "work_started"
        ];
        const existingBooking = await Booking.findOne({
            labourId: labour._id,
            status: {$in: activeStatuses},
            scheduledAt: {$lt: endAt},
            endAt: {$gt: startAt}
        })
        if(existingBooking){
            return res.status(409).json({
                error: "This labourer is already booked during the selected time. Please choose another time or labourer."
            });
        }
        const newbooking = await Booking.create({
            userId: req.user._id,
            labourId,
            category,
            scheduledAt: startAt,
            durationHours,
            endAt
        })
        console.log("Scheduled At:", req.body.scheduledAt);
        console.log("Server Time:", new Date().toISOString());
        res.status(201).json(newbooking);
    }catch(err){
        return res.status(400).json({error: err.message})
    }
})
router.get("/my",authorizedRoles("user"),async(req,res)=>{
 try{
    if(!req.isAuthenticated()) return res.status(401).json({error: "Not logged in"});
   const bookings = await Booking.find({
    userId: req.user._id,
   }).populate({ 
    path: "labourId",
    select: "category skills bio photoUrl hourlyRate avgRating ratingCount location",
    populate: { path: "userId", select: "name email phone", }, 
}).sort({ scheduledAt: 1 });
return res.json(bookings);
 }catch(err){
    return res.status(400).json({error: err.message});
 }
})
router.get("/labourer/my",requireverifiedLabourer,async(req,res)=>{
    try{
    if(!req.isAuthenticated()) return res.status(401).json({error: "Not logged in"}); 
    const labour = await Labour.findOne({
        userId: req.user._id,
        isVerified: true
    })
    if(!labour){
         return res.status(404).json({
        error: "Labour profile not found for this account",
      });
    }
    const bookings = await Booking.find({
         labourId: labour._id,
    })
      .populate("userId", "name email phone")
      .sort({ scheduledAt: 1 });

    return res.json(bookings);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});
router.patch("/:id/progress",requireverifiedLabourer,validate(bookingIdParamsSchema, "params"),validate(progressschema),async(req,res)=>{
 try{
     if (!mongoose.isValidObjectId(req.params.id)){
            return res.status(400).json({ error: "Invalid booking ID" });
        }
   const transitions = {
      accepted: "on_the_way",
      on_the_way: "arrived",
      arrived: "work_started",
      work_started: "completed"
   }
   const {status} = req.body;
   if (!Object.values(transitions).includes(status)) {
            return res.status(400).json({
                error: "Invalid progress status"
            });
        }
    const labour = await Labour.findOne({
        userId: req.user._id
    })
   if(!labour){
     return res.status(404).json({
                error: "Labour profile not found"
            });
   }
   const currentstatus = Object.keys(transitions).find(
    key => transitions[key] === status
   )
   const booking = await Booking.findOneAndUpdate(
    {
        _id: req.params.id,
        labourId: labour._id,
        status: currentstatus
    },
    {
        $set: {status}
    },
    {
         new: true,
        runValidators: true
    }
   )
     if (!booking) {
            return res.status(400).json({
                error: "Booking not found or progress is out of order"
            });
        }

        return res.json(booking);
 }catch(err){
    return res.status(500).json({ error: err.message });
 }
})
router.get("/user/:userId", authorizedRoles("user"),validate(userIdParamsSchema, "params"),async(req,res)=>{
    try{
         if (!req.isAuthenticated()) {
            return res.status(401).json({ error: "Not logged in" });
        }
        if(req.user._id.toString() != req.params.userId){
            return res.status(403).json({error: "Access denied"})
        }
        const userbooking = await Booking.find({userId: req.params.userId}).populate("labourId");
        res.json(userbooking);
    }catch(err){
        return res.status(400).json({error: err.message});
    }
})
router.get("/labour/:labourId",requireverifiedLabourer,validate(labourIdParamsSchema, "params"),async(req,res)=>{
    try{
        const labour = await Labour.findOne({
            userId: req.user._id
        })
        if(!labour){
            return res.status(404).json({
                error: "Labour profile not found"
            })
        }
        if(labour._id.toString() != req.params.labourId){
            return res.status(403).json({error: "Acess denied"})
        }
        const labourbooking = await Booking.find({labourId: req.params.labourId}).populate("userId","name email phone");
        res.json(labourbooking);
    }catch(err){
        return res.status(400).json({error: err.message});
    }
})
async function updatestatus(req,res,currentstatus,newstatus){
    try{
    if(!req.isAuthenticated()) return res.status(401).json({error: "Not logged in"});
     if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: "Invalid booking ID" });
    }
    const labour = await Labour.findOne({
        userId: req.user._id
    })
    if (!labour) {
      return res.status(404).json({ error: "Labour profile not found" });
    }
    const booking = await Booking.findOneAndUpdate({
        _id: req.params.id,
        labourId: labour._id,
        status: currentstatus
    },
     { $set: { status: newstatus } },
      { new: true, runValidators: true })
       if (!booking) {
      return res.status(404).json({ error: "Booking not found or status has changed" });
    }

    return res.json(booking);
    }catch(err){
     return res.status(500).json({ error: err.message });
    }
}
router.patch("/:id/accept",requireverifiedLabourer,validate(bookingIdParamsSchema, "params"),(req,res)=>{
    updatestatus(req,res,"pending","accepted")
})
router.patch("/:id/reject",requireverifiedLabourer,validate(bookingIdParamsSchema, "params"),(req,res)=>{
    updatestatus(req,res,"pending","rejected")
})
router.patch("/:id/complete",requireverifiedLabourer,validate(bookingIdParamsSchema, "params"),(req,res)=>{
    updatestatus(req,res,"work_started","completed")
})
router.patch("/:id/cancel",authorizedRoles("user"),validate(bookingIdParamsSchema, "params"),async(req,res)=>{
    try{
    if(!req.isAuthenticated()) return res.status(401).json({error: "Not logged in"});
     if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: "Invalid booking ID" });
    }
    
    const booking = await Booking.findOneAndUpdate({
        _id : req.params.id,
        userId: req.user._id,
        status: {$in: ["pending", "accepted"]}
    },{
        $set: { status: "cancelled" },
      },
      {
        new: true,
        runValidators: true,
      }
    );
      if(!booking){
        return res.status(404).json({
        error: "Booking not found or can no longer be cancelled"
      });
    }
    return res.json(booking)
      }catch(err){
        return res.status(500).json({ error: err.message });
      }
    })
module.exports = router