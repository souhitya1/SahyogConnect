const path = require("path");

require("dotenv").config({
  path: path.join(__dirname, "../.env")
});
if (!process.env.SESSION_SECRET) {
    throw new Error("SESSION_SECRET is missing from .env");
}
if (!process.env.MONGO_URL) {
    throw new Error("MONGO_URL is missing from .env");
}
const rateLimit = require("express-rate-limit");
const express = require('express');
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, 
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many login attempts. Please try again after 15 minutes."
    }
});
const adminLoginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many admin login attempts. Try again after 15 minutes."
    }
});
const signupLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many signup attempts. Please try again after 15 minutes."
    }
});
const mongoose = require('mongoose');
const cors = require('cors');
const passport = require("passport");
const ejsMate = require("ejs-mate");
const session = require('express-session');
const helmet = require("helmet");
const app = express();
if (process.env.NODE_ENV === "production") {
    app.set("trust proxy", 1);
}
app.use(helmet());
const flash = require("connect-flash")
const LocalStrategy = require('passport-local').Strategy;
const User = require("./models/user")
const PORT = process.env.PORT || 8080;
const MongoStore = require("connect-mongo").default;
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173", credentials: true }));
app.use(express.json());
app.set("views", path.join(__dirname, "/views"));
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));
app.set("view engine", "ejs");
app.engine("ejs", ejsMate);
app.use(session({ secret: process.env.SESSION_SECRET, resave: false, saveUninitialized: false ,
  store:MongoStore.create({
        mongoUrl: process.env.MONGO_URL,
        collectionName: "sessions",
        ttl: 24 * 60 * 60
    }),
  cookie: {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    maxAge: 24 * 60 * 60 * 1000
  }}));
app.use(flash());
app.use(passport.initialize());
app.use(passport.session());

passport.use(new LocalStrategy({ usernameField: 'email' }, User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

async function startServer() {
    try {

        await mongoose.connect(process.env.MONGO_URL);

        console.log("MongoDB connected successfully");

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (err) {
        console.error("Server startup failed:", err.message);
        process.exit(1);
    }
}
app.use("/sahyog/auth/login",loginLimiter);
app.use("/sahyog/auth/admin-login",adminLoginLimiter);
app.use("/sahyog/auth/signup",signupLimiter)
app.use('/sahyog/auth', require('./routes/auth.routes'));
app.use('/sahyog/labour', require('./routes/labour.routes'));
app.use("/sahyog/bookings",require("./routes/booking.routes"));
app.use("/sahyog/reviews",require("./routes/review.routes"));
app.use("/sahyog/verification",require("./routes/verification.routes"));
app.use("/sahyog/ai",require("./routes/sahyog.routes"))
app.use("/sahyog/conversations", require("./routes/conversation.routes"));
app.get("/",(req,res)=>{
    res.json({message: "API running"});
})
startServer();