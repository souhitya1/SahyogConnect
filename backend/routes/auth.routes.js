const express = require("express");
const router = express.Router();
const passport = require("passport");
const User = require("../models/user")
const {signupschema,loginschema} = require("../validations/auth.validation");
const validate = require("../middleware/validate")
const safeuser = (user)=>({
   _id: user._id,
   name: user.name,
   email: user.email,
    phone: user.phone,
    role: user.role,
    isAdmin: user.isAdmin,
    isVerified: user.isVerified,
    verificationStatus: user.verificationStatus
})
router.post("/signup",validate(signupschema),async(req,res)=>{
    try{
        let { name, email, password, role, phone } = req.body;
        let newUser = new User({ name, email , role, phone});
        let registeruser = await User.register(newUser, password);
        req.session.regenerate((err)=>{
          if(err){
            return res.status(500).json({
              error: "Session regenaretion failed"
            })
          }
        req.logIn(registeruser, (err) => {
         if (err) return res.status(500).json({ error: "Login after signup failed" });
         req.session.save((err)=>{
          if(err){
             return res.status(500).json({
                error: "Session saving failed"
            });
          }
          return res.status(201).json({
            message: "Succesfully signed up",
            user: safeuser(registeruser)
          })
         })
        })
      })
    }catch(err){
      res.status(400).json({ error: err.message });
    }
});


router.post("/login",validate(loginschema),(req,res,next)=>{
    passport.authenticate("local",(err,user,info)=>{
    if (err){
      return res.status(500).json({ error: "Something went wrong" });
    }
    if (!user){
       return res.status(401).json({ error: info?.message || "Invalid credentials" });
    }
    req.session.regenerate((err)=>{
      if(err){
        return res.status(500).json({
          error: "Session regenaration failed"
        })
      }
    req.logIn(user,(err)=>{
    if (err) return res.status(500).json({ error: "Login failed" });
    req.session.save((err)=>{
      if(err){
        return res.status(500).json({
          error: "Session save failed"
        })
      }
     return res.json({
      message: "Successfully logged in",
      user: safeuser(user)
     });
    });
    });
});
})(req,res,next);
});
router.post("/logout", (req, res) => {
  req.logout((err) => {
    if (err) return res.status(500).json({ error: "Logout failed" });
    req.session.destroy((err)=>{
      if(err){
        return res.status(500).json({
          error: "Session destruction failed"
        })
      }
       res.clearCookie("connect.sid", {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "lax"
            });
    })
    res.json({ message: "Logged out" });
  });
});
router.get("/me",(req,res)=>{
    if(!req.isAuthenticated()){
      return res.status(401).json({ error: "Not logged in" });
    }
    return res.json({user: safeuser(req.user)})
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
  }
  if (!admin.isAdmin) {
    return res.status(403).json({
        error: "This account is not an admin account"
    });
}
  req.session.regenerate((err)=>{
    if(err){
      return res.status(500).json({
        error: "Session regenerate failed"
      })
    }
  req.login(admin, (err) => {
            if (err){
              return res.status(500).json({
                error: "Login after signup failed"
              })
            }
             req.session.save((err)=>{
              if (err) {
                return res.status(500).json({
                  error: "Session saving failed"
                })
         }
         return res.status(200).json({
           message: "Successfully signed up",
            user: safeuser(admin)
         })
        });
      });
    })
}catch(err){
   console.error("Admin login error:", err);
        res.status(500).json({
            error: "Admin login failed."
        });
}
})
module.exports = router