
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
        .default(1000)
});

module.exports = { searchschema };
