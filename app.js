const express = require("express")
const cors = require("cors")
const jwt = require("jwt-simple")
const Song = require("./models/songs")
const User = require("./models/users")
const bcrypt = require("bcryptjs")

const app = express()
app.use(cors())



app.use(express.json())



const router = express()
express.Router()
const secret = "supersecret"


router.post("/user", async function(req, res) {

   if (!req.body.username || !req.body.password) {
      res.status(400).json(
         { error: "Missing username and/or password"});
      return;
   }

   
   const hash = bcrypt.hashSync(req.body.password, 10)

   const newuser = new User({
      username: req.body.username,
      password: hash,
      status:   req.body.status
   });

   try {
      await newuser.save();
      res.sendStatus(201);  
   }
   catch (ex) {
      res.status(400).send(ex.message);
   }
});

//authenticate a user to sign in
router.post("/auth", async(req,res) =>{
   if(!req.body.username || !req.body.password){
      res.status(401).json({error: "Missing username or password"})
      return
   }

   try{
      const user = await User.findOne({username: req.body.username})
      if (!user){
         res.status(401).json({error: "User not found"})
     
      }
      else{
        
        if(bcrypt.compareSync(req.body.password,user.password)){
            const token = jwt.encode({username: user.username}, secret)
            res.json({token: token, username: user.username, userID: user._id})
         }
         else{
            res.status(401).json({error: "Invalid password"})
         }
      }
   }
   catch(err){
      res.status(400).send(err.message)
   }

      
   })


router.get("/songs", async(req,res) =>{
    try{
        const songs = await Song.find({})
       
        res.send(songs)
        console.log(songs)
    }
    catch (err){
        console.log(err)

    }
})


router.get("/songs/:id", async(req,res) =>{
    try{
        const song = await Song.findById(req.params.id)
        res.json(song)
    }
    catch(err){
        res.status(400).send(err)
    }
})


router.post("/songs", async function(req, res) {
    
   try {
      const song = new Song(req.body);
      
      await song.save();
      
      res.status(201).json(song);
   }
   catch (err) {
    
      res.status(400).send(err.message);
   }
});


router.delete("/delete/:id", async(req,res) =>{
    
    try{
        const result = await Song.deleteOne({_id: req.params.id})
        if (result.deletedCount === 0){
            res.sendStatus(400)
        }
        else{
            res.sendStatus(204)
        }
    }
    catch(err){
        res.status(400).send(err)

    }

})

/
router.put("/songs/:id", async(req,res) =>{
    
    try{
        const song = req.body
        
        await Song.updateOne({_id: req.params.id}, song)
        res.sendStatus(204)
    }
    catch(err){
        res.status(400).send(err)

    }
})


router.put("/playlist", async(req,res) =>{
    try{
        const user = await User.findById(req.body.userID)
        await user.updateOne({$push: {playlist: req.body.songID}})
        console.log(user)
        res.sendStatus(204)
    }
    catch(err){
        res.status(400).send(err)
    }
})

router.get("/user/playlist/:id", async(req,res) =>{
    try{
        const user = await User.findById(req.params.id)
        const songIds = user.playlist
        const songs = await Song.find({
            _id: { $in: songIds }
        });


        res.json(songs)
    }
    catch(err){
        res.status(400).send(err)
    }
})

app.use("/api",router)

const PORT = process.env.PORT || 3000

app.listen(PORT, () =>{
    console.log("Listening")
})