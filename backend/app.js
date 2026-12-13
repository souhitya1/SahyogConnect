const path = require("path");

require("dotenv").config({
  path: path.join(__dirname, "../.env")
});
console.log("Admin email loaded:", !!process.env.ADMIN_EMAIL);
console.log("Admin password loaded:", !!process.env.ADMIN_PASSWORD);
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const passport = require("passport");
const ejsMate = require("ejs-mate");
const session = require('express-session');
const app = express();
const flash = require("connect-flash")
const LocalStrategy = require('passport-local').Strategy;
const User = require("./models/user")
app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(express.json());
app.set("views", path.join(__dirname, "/views"));
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));
app.set("view engine", "ejs");
app.engine("ejs", ejsMate);
app.use(session({ secret: process.env.SESSION_SECRET, resave: false, saveUninitialized: false ,cookie: {
    httpOnly: true,
    secure: false,
    sameSite: "lax",
    maxAge: 24 * 60 * 60 * 1000
  }}));
app.use(flash());
app.use(passport.initialize());
app.use(passport.session());

passport.use(new LocalStrategy({ usernameField: 'email' }, User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

mongoose.connect(process.env.MONGO_URL)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error(err));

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
app.listen(process.env.PORT, () => console.log(`Server running on ${process.env.PORT}`));