const express = require("express");
const router = express.Router();
const passport = require("passport");
const User = require("../models/user")
const {signupschema,loginschema} = require("../validations/auth.validation");
const validate = require("../middleware/validate")

router.post("/signup",validate(signupschema),async(req,res)=>{
    try{
        let { name, email, password, role, phone } = req.body;
        let newUser = new User({ name, email , role, phone});
        let registeruser = await User.register(newUser, password);
        req.logIn(registeruser, (err) => {
         if (err) return res.status(500).json({ error: "Login after signup failed" });
         req.session.save((err)=>{
          if(err){
             return res.status(500).json({
                error: "Session saving failed"
            });
          }
         })
         res.status(201).json({ message: "Successfully signed up", user: {_id: registeruser._id, name: registeruser.name, phone: registeruser.phone, email: registeruser.email, role: registeruser.role} });
        })
    }catch(err){
      res.status(400).json({ error: err.message });
    }
});


router.post("/login",validate(loginschema),(req,res,next)=>{
    passport.authenticate("local",(err,user,info)=>{
    if (err) return res.status(500).json({ error: "Something went wrong" });
    if (!user) return res.status(401).json({ error: info?.message || "Invalid credentials" });
    req.logIn(user,(err)=>{
    if (err) return res.status(500).json({ error: "Login failed" });
    res.json({ message: "Successfully logged in", user });
    })
    })(req,res,next);
})
router.post("/logout", (req, res) => {
  req.logout((err) => {
    if (err) return res.status(500).json({ error: "Logout failed" });
    res.json({ message: "Logged out" });
  });
});
router.get("/me",(req,res)=>{
    if(req.isAuthenticated()) return res.json({user: req.user});
      res.status(401).json({ error: "Not logged in" });
})
router.post("/admin-login",async(req,res)=>{
  try{
  const{email,password} = req.body;
  if(!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD){
    return res.status(500).json({
      error: "Admin credentials are not configured."
    })
  }
  if(email?.trim().toLowerCase() != process.env.ADMIN_EMAIL || password != process.env.ADMIN_PASSWORD){
    return res.status(401).json({
      error: "Invalid credentials entered"
    })
  }
  let admin = await User.findOne({
    email: process.env.ADMIN_EMAIL
  });
  if(!admin){
    admin = new User({
      name: "Sahyog admin",
      email: process.env.ADMIN_EMAIL,
      role: "user",
      isAdmin: true
    })
  await admin.setPassword(process.env.ADMIN_PASSWORD);
  await admin.save();
  }else{
    admin.role= "user";
    admin.isAdmin= true;
    await admin.setPassword(process.env.ADMIN_PASSWORD);
    await admin.save();
  }

  req.login(admin, (err) => {
            if (err) return next(err);
             req.session.save((err)=>{
              if (err) {
                return next(err);
         }
             
            return res.json({
                message: "Admin login successful.",
                user: {
                    _id: admin._id,
                    name: admin.name,
                    email: admin.email,
                    role: admin.role,
                    isAdmin: true
                }
            });
        });
      });

}catch(err){
   console.error("Admin login error:", err);
        res.status(500).json({
            error: "Admin login failed."
        });
}
})
module.exports = router