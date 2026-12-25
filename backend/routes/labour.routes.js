const express = require("express");
const router = express.Router();

const Labour = require("../models/labour");
const requireVerifiedLaborer = require("../middleware/requireverifiedLabourer");
const upload = require("../middleware/upload");
const cloudinary = require("../config/cloudinary");
const validate = require("../middleware/validate");
const Booking = require("../models/booking");

const { labourschema } = require("../validations/labour.validation");
const { searchschema } = require("../validations/search.validation");
const { objectIdSchema } = require("../validations/id.validation");

const uploadToCloudinary = async (fileBuffer, mimetype) => {
    const base64Image = fileBuffer.toString("base64");

    return await cloudinary.uploader.upload(
        `data:${mimetype};base64,${base64Image}`,
        {
            folder: "sahyogconnect/labourers",
            resource_type: "image"
        }
    );
};


router.post(
    "/",
    requireVerifiedLaborer,
    upload.single("photo"),
    validate(labourschema),
    async (req, res) => {
        let uploadedImage = null;
        let databaseUpdated = false;

        try {
            const {
                category,
                skills,
                bio,
                hourlyRate,
                lng,
                lat
            } = req.body;

            const latitude = Number(lat);
            const longitude = Number(lng);
            const rate = Number(hourlyRate);

            
            if (
                !Number.isFinite(longitude) ||
                !Number.isFinite(latitude) ||
                longitude < -180 ||
                longitude > 180 ||
                latitude < -90 ||
                latitude > 90
            ) {
                return res.status(400).json({
                    error: "Valid longitude and latitude are required"
                });
            }

            
            if (!Number.isFinite(rate) || rate <= 0) {
                return res.status(400).json({
                    error: "Please select a valid hourly rate"
                });
            }

            
            const existingLabour = await Labour.findOne({
                userId: req.user._id
            });

            
            if (req.file) {
                uploadedImage = await uploadToCloudinary(
                    req.file.buffer,
                    req.file.mimetype
                );
            }

            const updateData = {
                category: category.trim().toLowerCase(),

                skills: skills
                    ? skills.split(",")
                        .map(skill => skill.trim())
                        .filter(Boolean)
                    : [],

                hourlyRate: rate,
                bio,

                isVerified: true,

                location: {
                    type: "Point",
                    coordinates: [longitude, latitude]
                }
            };

            if (uploadedImage) {
                updateData.photoUrl = uploadedImage.secure_url;
                updateData.photoPublicId = uploadedImage.public_id;
            }

            
            const labourer = await Labour.findOneAndUpdate(
                { userId: req.user._id },
                {
                    $set: updateData,
                    $setOnInsert: {
                        userId: req.user._id
                    }
                },
                {
                    upsert: true,
                    new: true,
                    runValidators: true
                }
            );

            databaseUpdated = true;

            
            if (
                uploadedImage &&
                existingLabour?.photoPublicId
            ) {
                try {
                    await cloudinary.uploader.destroy(
                        existingLabour.photoPublicId
                    );
                } catch (deleteError) {
                    console.error(
                        "Old Cloudinary image deletion failed:",
                        deleteError
                    );
                }
            }

            return res.status(200).json(labourer);

        } catch (err) {
            console.error("POST /labour error:", err);

            
            if (uploadedImage && !databaseUpdated) {
                try {
                    await cloudinary.uploader.destroy(
                        uploadedImage.public_id
                    );
                } catch (deleteError) {
                    console.error(
                        "Cloudinary cleanup failed:",
                        deleteError
                    );
                }
            }

            return res.status(500).json({
                error: "Unable to create or update labour profile"
            });
        }
    }
);


router.get(
    "/search",
    validate(searchschema, "query"),
    async (req, res) => {
        try {
            const{
                lat,
                lng,
                category,
                radius,
                minRating,
                minPrice,
                maxPrice,
                sortBy,
                scheduledAt,
                durationHours
            } = req.validatedQuery

            const requestedStartAt = new Date(scheduledAt);
            const requestedEndAt= new Date(requestedStartAt.getTime() + durationHours * 60 * 60 * 1000);
            const activeStatuses = [
            "pending",
            "accepted",
             "on_the_way",
            "arrived",
            "work_started"
             ];

            const filters= {
                category: category.toLowerCase(),
                isVerified: true,
                availability: true,
                avgRating: {$gte: minRating}
            };
            if(minPrice !== undefined || maxPrice!== undefined){
                filters.hourlyRate = {};
                if(minPrice !== undefined){
                    filters.hourlyRate.$gte = minPrice
                }
                if(maxPrice !== undefined){
                    filters.hourlyRate.$lte = maxPrice
                }
            }

            const results = await Labour.aggregate([
                {
                    $geoNear: {
                        near: {
                            type: "Point",
                            coordinates: [lng, lat]
                        },
                        distanceField: "distance",
                        maxDistance: radius,
                        spherical: true,
                        query: filters
                    }
                    
                },
                {
    $lookup: {
        from: Booking.collection.name,
        let: {
            labourId: "$_id"
        },
        pipeline: [
            {
                $addFields: {
                    effectiveEndAt: {
                        $ifNull: [
                            "$endAt",
                            { $add: ["$scheduledAt", 2 * 60 * 60 * 1000] }
                        ]
                    }
                }
            },
            {
                $match: {
                    $expr: {
                        $and: [
                            { $eq: ["$labourId", "$$labourId"] },
                            { $in: ["$status", activeStatuses] },
                            { $lt: ["$scheduledAt", requestedEndAt] },
                            { $gt: ["$effectiveEndAt", requestedStartAt] }
                        ]
                    }
                }
            },
            { $limit: 1 }
        ],
        as: "conflictingBookings"
    }
},
{
    $match: {
        conflictingBookings: { $eq: [] }
    }
},

                {
    $addFields: {
        effectiveEndAt: {
            $cond: {
                if: { $ne: [{ $type: "$endAt" }, "date"] },
                then: {
                    $add: [
                        "$scheduledAt",
                        2 * 60 * 60 * 1000
                    ]
                },
                else: "$endAt"
            }
        }
    }
},

                {
                    $sort: (()=>{
                        switch(sortBy){
                       case "rating":
                        return{
                           avgRating: -1,
                          ratingCount: -1 
                        };
                        case "price_low":
                return {
                    hourlyRate: 1
                };

            case "price_high":
                return {
                    hourlyRate: -1
                };

            case "distance":
                return {
                    distance: 1
                };

            default:
                return {
                    score: -1
                };
                    }
                    })()
                },

                {
                    $limit: 20
                },

                {
                    $project: {
                        userId: 1,
                        category: 1,
                        skills: 1,
                        bio: 1,
                        photoUrl: 1,
                        hourlyRate: 1,
                        location: 1,
                        avgRating: 1,
                        ratingCount: 1,
                        availability: 1,
                        distance: 1
                    }
                }
            ]);

            return res.json(results);

        } catch (err) {
            console.error("Labour search error:", err);

            return res.status(500).json({
                error: "Unable to search for labourers"
            });
        }
    }
);

// Get public labour profile by ID
router.get(
    "/:id",
    validate(objectIdSchema, "params"),
    async (req, res) => {
        try {
            const findLabour = await Labour.findOne({
                _id: req.params.id,
                isVerified: true
            }).populate("userId", "name");

            if (!findLabour) {
                return res.status(404).json({
                    error: "Labour profile not found"
                });
            }

            return res.json(findLabour);

        } catch (err) {
            console.error("GET /labour/:id error:", err);

            return res.status(500).json({
                error: "Unable to retrieve labour profile"
            });
        }
    }
);

module.exports = router;