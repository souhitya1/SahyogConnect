
const Joi = require("joi");

const searchschema = Joi.object({
    lng: Joi.number()
        .min(-180)
        .max(180)
        .required(),

    lat: Joi.number()
        .min(-90)
        .max(90)
        .required(),

    category: Joi.string()
        .trim()
        .min(2)
        .max(50)
        .required(),

    radius: Joi.number()
        .positive()
        .max(100000)
        .default(1000),

    minRating: Joi.number()
    .min(0)
    .max(5)
    .default(0),

    minPrice: Joi.number()
    .min(0),

    maxPrice: Joi.number()
    .positive(),

    sortBy: Joi.string()
    .valid("recommended", "rating", "price_low", "price_high", "distance")
    .default("recommended"),
    scheduledAt: Joi.date().iso().greater("now").required(),
    durationHours: Joi.number().integer().min(1).max(8).required(),
}).custom((value,helpers)=>{
    if(value.minPrice !== undefined &&
        value.maxPrice !== undefined &&
        value.minPrice > value.maxPrice
    ){
        return helpers.error("any.invalid");
    }
    return value;
}).unknown(false);

module.exports = { searchschema };
