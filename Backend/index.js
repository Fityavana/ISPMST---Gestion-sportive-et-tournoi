const express = require("express");
const app = express();
const Tournois = require("./service/tournoi");
const Tournoise = require("./service/tournois");
const mysql = require("mysql2");
const { DataTypes, Op } = require("sequelize");
const bd = require("./models");
const { User, Equip, Match, Tournoi, Pool} = require("./models");
const cors = require('cors');
const bodyParser = require('body-parser');
const jwt = require("jsonwebtoken");
const bcrypt = require('bcrypt');
const dotenv = require('dotenv');
const tournoi = require("./models/tournoi");
dotenv.config();
app.use(cors())

/* app.use(function(req,res,next){
  res.setHeader('Access-Control-Allow-Origin','*');
  res.setHeader('Access-Control-Allow-Methods','GET, POST, PUT, DELETE');
  res.setHeader('Access-Control-Allow-Headers','Content-Type');
  res.setHeader('Access-Control-Allow-Credentials',true);
  next();

})*/
app.use(bodyParser.json())

//#region token
app.get("/refreshtoken", async(req,res) =>{
  let token = req.headers['x-access-token'] || req.headers['authorization'];
    if (token && token.startsWith('Bearer ')) {
        token = token.slice(7, token.length);
    }
    
    if (token) {
      jwt.verify(token, process.env.TOKEN_SECRET, (err, decoded) => {
          if (err) {
            res.statusCode = 401;
            return res.json('token_not_valid');
          } else {
              var user = decoded;

              const accessToken = jwt.sign({id:user.id,username:user.username,email:user.email}, process.env.TOKEN_SECRET,{
                expiresIn: "2h",
              });
              const refreshToken = jwt.sign({id:user.id,username:user.username,email:user.email}, process.env.TOKEN_SECRET,{
                expiresIn: "3h",
              });
              user.token = accessToken; 
             
              return res.json({...user,token:accessToken,refresh:refreshToken});
            }
            
      });
    } else {
      res.statusCode = 401;
      return res.json('No authorize');
  }

});
app.get("/isauth", async(req,res) =>{
  let token = req.headers['x-access-token'] || req.headers['authorization'];
    if (!!token && token.startsWith('Bearer ')) {
        token = token.slice(7, token.length);
    }
    
    if (token) {
      jwt.verify(token, process.env.TOKEN_SECRET, (err, decoded) => {
          if (err) {
            return res.json({auth:false});
          } else {
              
              return res.json({auth:true});
            }
            
      });
    } else {
      return res.json({auth:false});
  }

});
//#endregion

//#region match controllers
app.post("/match/create", async(req,res)=>{
  const { id_equip1,id_equip2,score_equip1,score_equip2,date } = req.body;

  let token = req.headers['x-access-token'] || req.headers['authorization'];
    if (!!token && token.startsWith('Bearer ')) {
        token = token.slice(7, token.length);
    }
    
    if (token) {
      jwt.verify(token, process.env.TOKEN_SECRET, async(err, decoded) => {
          if (err) {
              return res.status(401).json('No authorized');
          } else {
            try {
              const match = await Match.create({ id_equip1,id_equip2,score_equip1,score_equip2,date  });
              return res.json(match);
            } catch (error) {
              console.log(error);
              return res.json({ statusCode: 500, error: "Something went wrong" });
            }
          }
      });
  } else {
      return res.status(401).json('token_required');
  }
  
});


//mampiditra score
app.put("/match/update", async(req,res)=>{
  const {id,id_equip1,id_equip2,score_equip1,score_equip2,point1,point2,date,type,id_tournoi} = req.body;
  let token = req.headers['x-access-token'] || req.headers['authorization'];
    if (!!token && token.startsWith('Bearer ')) {
        token = token.slice(7, token.length);
    }
    
    if (token) {
      jwt.verify(token, process.env.TOKEN_SECRET, async(err, decoded) => {
          if (err) {
             res.statusCode = 401 
              return res.json({message:'No authorized'});
          } else {
            try {
              var tourn = await Tournoi.findByPk(id_tournoi);
              const m1 = await Match.findByPk(id);
              var ma = await Match.findByPk(m1.next);
              const match = await Match.update({id_equip1,id_equip2,score_equip1,score_equip2,point1,point2},
                {
                  where: {
                    id
                  },
                });
              
              var df = score_equip1 - score_equip2
              var inc = (df==0)?1:3
              var ad = m1.score_equip1 - m1.score_equip2
              var c = 0;
              //if(type==16 || type>tourn.nbr_pool)
             if(type==16 || type>tourn.nbr_pool){
                const p = await Pool.findAll({where:{idequipe:id_equip1,idtournoi:id_tournoi} });
                console.log("polllsss1",p)
                if(p.length>0){
                  var nbrinc = parseInt(p[0].nbr)+1
                  if(m1.score_equip1!=null && m1.score_equip2!=null){
                    nbrinc = parseInt(p[0].nbr)
                    c = (ad==0)?1:3
                    if(ad<0)
                      c=0
                  }
                  if(df<0)
                    inc=0
                  let inc2 = parseInt(p[0].point)+inc-c
                  
                  const pool = await Pool.update({...p[0],point:inc2,nbr:nbrinc},
                    {
                      where: {
                        id:p[0].id
                      },
                    });
                }
                c=0
                inc = (df==0)?1:3
                const p2 = await Pool.findAll({where:{idequipe:id_equip2,idtournoi:id_tournoi} });
                  console.log("polllsss2",p2)
                  if(p2.length>0){
                    if(m1.score_equip1!=null && m1.score_equip2!=null){
                      c = (ad==0)?1:3
                      if(ad>0)
                        c=0
                    }
                    if(df>0)
                      inc = 0
                    let inc2 = parseInt(p2[0].point)+inc-c
                    
                    const pool2 = await Pool.update({...p2[0],point:inc2,nbr:nbrinc},
                      {
                        where: {
                          id:p2[0].id
                        },
                      });
                  }
                  if(p){
                    var pools = await Pool.findAll({where:{name:p[0].name,idtournoi:id_tournoi}});
                    var test = true;
                    var max1 = 0;
                    var max2 = 1;
                    
                    for (let index = 0; index < pools.length; index++) {
                        if(pools[index].nbr<3){
                          test = false;
                          break;
                        }
                        if(max1<index && pools[max1].point<pools[index].point){
                          max2 = max1;
                          max1 = index;
                        }
                        else if(max2<index && pools[max2].point<pools[index].point){
                          max2 = index;
                        }
                        
                    }
                    if(test){
                      //entre dans 8eme 
                      const matchp = await Match.update({...ma, id_equip1:pools[max1].idequipe},
                        {
                          where: {
                            id:ma.id
                          },
                        });
                        
                      let tp = tourn.nbr_pool;
                      let typ = (tp<=0)?8:tp;
                      //find matchs typ
                      const match8 = await Match.findAll(
                        {
                          where: {
                            id_tournoi:id_tournoi,
                            type:typ
                          },
                        });
                      //choisir un match aleatoire
                      for (let index = 0; index < match8.length; index++) {
                        if(match8[index].id!=ma.id){
                          var trouve = false;
                          for (let index2 = 0; index2 < pools.length; index2++) {
                            if(pools[index2].idequipe==match8[index].id_equip2){
                              const matchp1 = await Match.update({...match8[index], id_equip2:pools[max2].idequipe},
                              {
                                where: {
                                  id:match8[index].id
                                },
                              });
                              trouve=true
                              break;
                            }
                          }
                          if(!trouve){
                            if(match8[index].id_equip2==null){
                              const matchp1 = await Match.update({...match8[index], id_equip2:pools[max2].idequipe},
                              {
                                where: {
                                  id:match8[index].id
                                },
                              });
                              break;
                            }
                          }
                        }
                      }
                      
                      console.log("ireo tafakatra score(1,2):",pools[max1].point,',',pools[max2].point," equipe:",pools[max1].idequipe,',',pools[max2].idequipe);
                    }
                  }
                    
              }
              else if(type==8 || type==4 || type==2){
                if(m1){
                  
                  if(ma){
                    if(df>0){//equipe1 gagne
                      if(ma.id_equip1==null || ma.id_equip1==id_equip2){
                        const match1 = await Match.update({...ma, id_equip1:id_equip1},
                          {
                            where: {
                              id:ma.id
                            },
                          });
                      }else if(ma.id_equip2==null || ma.id_equip2==id_equip2){
                        const match1 = await Match.update({...ma, id_equip2:id_equip1},
                          {
                            where: {
                              id:ma.id
                            },
                          });
                      }
                      
                    }
                    else if(df<0){//equipe2 gagne
                      if(ma.id_equip1==null || ma.id_equip1==id_equip1){
                        const match1 = await Match.update({...ma, id_equip1:id_equip2},
                          {
                            where: {
                              id:ma.id
                            },
                          });
                      }else if(ma.id_equip2==null || ma.id_equip2==id_equip1){
                        const match1 = await Match.update({...ma, id_equip2:id_equip2},
                          {
                            where: {
                              id:ma.id
                            },
                          });
                      }
                      
                    }
                    else{
                      let df1 = point2 - point1
                      if(df1<0){//equipe 1 gagne
                        if(ma.id_equip1==null || ma.id_equip1==id_equip2){
                          const match1 = await Match.update({...ma, id_equip1:id_equip1},
                            {
                              where: {
                                id:ma.id
                              },
                            });
                        }else if(ma.id_equip2==null || ma.id_equip2==id_equip2){
                          const match1 = await Match.update({...ma,id_equip2:id_equip1},
                            {
                              where: {
                                id:ma.id
                              },
                            });
                        }
                        
                      }
                      else{//equipe 2 gagne
                        if(ma.id_equip1==null || ma.id_equip1==id_equip1){
                          const match1 = await Match.update({...ma, id_equip1:id_equip2},
                            {
                              where: {
                                id:ma.id
                              },
                            });
                        }else if(ma.id_equip2==null || ma.id_equip2==id_equip1){
                          const match1 = await Match.update({...ma, id_equip2:id_equip2},
                            {
                              where: {
                                id:ma.id
                              },
                            });
                        }
                      }
                    }
                  }
                  
                }
              }
              
              return res.json({
                statusCode: 200,
                message: `match with id: ${id} is modify successfully`,
              });
            } catch (error) {
              console.log(error);
              res.statusCode = 500;
              return res.json({ statusCode: 500, error: "Something went wrong" });
            }
          }
      });
  } else {
    res.statusCode = 401
      return res.json({message:'No authorized'});
  }
  
});

//manova date by id tournoi
app.put("/match/setdate", async(req,res) =>{
  const {id, liste } = req.body;
  try{
    liste.forEach(async element => {
      const m1 = await Match.findByPk(id);
      if(m1){
        const match = await Match.update({...element},
          {
            where: {
              id:element.id
            },
          });
      }
      
    });
    
  }
  catch (error){
    res.statusCode=404;
    return res
      .json({ statusCode: 404, error: "match Does not exist" });
  }
    
  res.statusCode = 500
  return res.json("bad request");

});
//getAllMatch by id tournoi
app.get("/match/all/:id", async(req,res) =>{
  let id_tournoi = req.params.id;
  var match = await Match.findAll({where:{id_tournoi},
    order: [
      ['date', 'ASC'],
    ], 
  });
  if (!match) {
    res.statusCode=404;
    return res
      .json({ statusCode: 404, error: "match Does not exist" });
  }
  
  return res.json(match);

});
//getAllMatch
app.get("/match/all", async(req,res) =>{
  var match = await Match.findAll();
  if (!match) {
    res.statusCode=404;
    return res
      .json({ statusCode: 404, error: "match Does not exist" });
  }
  
  return res.json(match);

});
//find equip by id
app.get("/match/:id", async(req,res) =>{
  let id = req.params.id;
  var match = await Match.findByPk(id);
  if (!match) {
    return res
      .json({ statusCode: 404, error: "User Does not exist" });
  }
  
  return res.json(match);

});

//#endregion

//#region equipControllers
app.post("/equip/create", async(req,res)=>{
  const { name } = req.body;

  let token = req.headers['x-access-token'] || req.headers['authorization'];
    if (!!token && token.startsWith('Bearer ')) {
        token = token.slice(7, token.length);
    }
    
    if (token) {
      jwt.verify(token, process.env.TOKEN_SECRET, async(err, decoded) => {
          if (err) {
              return res.status(401).json('No authorized');
          } else {
            try {
              const equip = await Equip.create({ name });
              return res.json(equip);
            } catch (error) {
              console.log(error);
              return res.json({ statusCode: 500, error: "Something went wrong" });
            }
          }
      });
  } else {
      return res.status(401).json('token_required');
  }
  
});

app.put("/equip/update", async(req,res)=>{
  const {id, name } = req.body;
  let token = req.headers['x-access-token'] || req.headers['authorization'];
    if (!!token && token.startsWith('Bearer ')) {
        token = token.slice(7, token.length);
    }
    
    if (token) {
      jwt.verify(token, process.env.TOKEN_SECRET, async(err, decoded) => {
          if (err) {
              return res.status(401).json('No authorized');
          } else {
            try {
              const equip = await Equip.update({ id, name },
                {
                  where: {
                    id
                  },
                });
              return res.json({
                statusCode: 200,
                message: `equip with id: ${id} is modify successfully`,
              });
            } catch (error) {
              console.log(error);
              res.statusCode=500;
              return res.json({ statusCode: 500, error: "Something went wrong" });
            }
          }
      });
  } else {
      res.status=401;
      return res.
      json('token_required');
  }
  
});

//getAllequip
app.get("/equip/all", async(req,res) =>{
  var equip = await Equip.findAll();
  if (!equip) {
    return res
      .json({ statusCode: 404, error: "Equipe Does not exist" });
  }
  
  return res.json(equip);

});
//find equip by id
app.get("/equip/:id", async(req,res) =>{
  let id = req.params.id;
  var equip = await Equip.findByPk(id);
  if (!equip) {
    return res
      .json({ statusCode: 404, error: "User Does not exist" });
  }
  
  return res.json(equip);

});

// Delete equip
app.delete("/equip/delete/:id", async (req,res) => {
  let id = req.params.id;

  let token = req.headers['x-access-token'] || req.headers['authorization'];
    if (!!token && token.startsWith('Bearer ')) {
        token = token.slice(7, token.length);
    }
    
    if (token) {
      jwt.verify(token, process.env.TOKEN_SECRET, async(err, decoded) => {
          if (err) {
              res.status=401;
              return res.json('No authorized');
          } else {
            try {
              var equip = await Equip.findByPk(id);
              if (!equip) {
                res.statusCode = 404;
                return res.json({ statusCode: 404, error: "Equip Does not exist" });
              }
          
              await Equip.destroy({
                where: { id },
              });
              return res.json({
                statusCode: 200,
                message: `equip with id: ${id} is deleted successfully`,
              });
            } catch (error) {
                res.statusCode=500;
                return res.json({ statusCode: 500, error: "Something went wrong" });
            }
          }
      });
  } else {
      res.status=401;
      return res.json('token_required');
  }
  
    
});
//#endregion

//#region users controllers

//create new user
app.post('/users/register', async(req, res) => {
  const { username, password,email } = req.body;
  const encryptedPassword = await bcrypt.hash(password, 10);
  try {
    const us =await User.findOne({
      where: { username },
    });
    if(us){
      res.statusCode=409;
      return res.json("username alredy use");
    }
    const user = await User.create({
      username,
      email,
      password:encryptedPassword
      
    });
    return res.json(user);
  } catch (error) {
    console.log(error);
    res.statusCode = 500;
    return res.json({ statusCode: 500, error: "Something went wrong" });
  }

});
//Login
app.post('/users/login', async(req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({where:{username} });

  try{
      //test if information user is valid
      if (user && await bcrypt.compare(password, user.password)) {
        const accessToken = jwt.sign({id:user.id,username:user.username,email:user.email}, process.env.TOKEN_SECRET,{
          expiresIn: "2h",
        });
        const refreshToken = jwt.sign({id:user.id,username:user.username,email:user.email}, process.env.TOKEN_SECRET,{
          expiresIn: "3h",
        });
        user.token = accessToken; 
        const userauth = {...user.dataValues,refresh:refreshToken}
        return res.json(userauth);
      } else {
          res.statusCode=401;
          return res.json("Invalid Credentials" );
      }
  } catch(e) {
    res.statusCode=500;
    return  res.json("Something went wrong");
  }
});
//getAlluser
app.get("/users/all", async(req,res) =>{
  let token = req.headers['x-access-token'] || req.headers['authorization'];
    if (!!token && token.startsWith('Bearer ')) {
        token = token.slice(7, token.length);
    }
    
    if (token) {
      jwt.verify(token, process.env.TOKEN_SECRET, async(err, decoded) => {
          if (err) {
              return res.status(401).json('No authorized');
          } else {
               var user = await User.findAll();
              if (!user) {
                return res
                  .json({ statusCode: 404, error: "User Does not exist" });
              } 
          }
              
          return res.json(user);
      });
  } else {
      return res.status(401).json('token_required');
  }
  

});
//find user by id
app.get("/users/:id", async(req,res) =>{
  let id = req.params.id;

  let token = req.headers['x-access-token'] || req.headers['authorization'];
    if (!!token && token.startsWith('Bearer ')) {
        token = token.slice(7, token.length);
    }
    
    if (token) {
      jwt.verify(token, process.env.TOKEN_SECRET, async(err, decoded) => {
          if (err) {
              return res.status(401).json('No authorized');
          } else {
            var user = await User.findByPk(id);
            if (!user) {
              return res
                .json({ statusCode: 404, error: "User Does not exist" });
            }
            
            return res.json(user);
          }
      });
  } else {
      return res.status(401).json('token_required');
  }
  

});

//Update user
app.put("/users/update", async(req,res)=>{
  const {id, username, email, password } = req.body;
  const encryptedPassword = await bcrypt.hash(password, 10);
  let token = req.headers['x-access-token'] || req.headers['authorization'];
    if (!!token && token.startsWith('Bearer ')) {
        token = token.slice(7, token.length);
    }
    
    if (token) {
      jwt.verify(token, process.env.TOKEN_SECRET, async(err, decoded) => {
          if (err) {
              return res.status(401).json('No authorized');
          } else {
            try {
              const user = await User.update({ id, username ,email, password:encryptedPassword},
                {
                  where: {
                    id
                  },
                });
              return res.json({
                statusCode: 200,
                message: `user with id: ${id} is modify successfully`,
              });
            } catch (error) {
              console.log(error);
              res.statusCode=500;
              return res.json({ statusCode: 500, error: "Something went wrong" });
            }
          }
      });
  } else {
      res.status=401;
      return res.
      json('token_required');
  }
  
});

// Delete user
app.delete("/users/delete/:id", async (req,res) => {
  let id = req.params.id;

  let token = req.headers['x-access-token'] || req.headers['authorization'];
    if (!!token && token.startsWith('Bearer ')) {
        token = token.slice(7, token.length);
    }
    
    if (token) {
      jwt.verify(token, process.env.TOKEN_SECRET, async(err, decoded) => {
          if (err) {
              return res.status(401).json('No authorized');
          } else {
            try {
              var user = await User.findByPk(id);
              if (!user) {
                return res
                  .json({ statusCode: 404, error: "Person Does not exist" });
              }
          
              await User.destroy({
                where: { id },
              });
              return res.json({
                statusCode: 200,
                message: `user with id: ${id} is deleted successfully`,
              });
            } catch (error) {
              return res
                .statusCode(500)
                .json({ statusCode: 500, error: "Something went wrong" });
            }
          }
      });
  } else {
      return res.status(401).json('token_required');
  }
  
    
});

//#endregion

//#region tournoi
//créer_original
app.post("/tournoi/create", async(req,res)=>{
  const { name,type,liste_equipe,week,days,nbr_pool} = req.body;

  let token = req.headers['x-access-token'] || req.headers['authorization'];
    if (!!token && token.startsWith('Bearer ')) {
        token = token.slice(7, token.length);
    }
    
    if (token) {
      jwt.verify(token, process.env.TOKEN_SECRET, async(err, decoded) => {
          if (err) {
              return res.status(401).json('No authorized');
          } else {
            try {
              const tournoi = await Tournoi.create({ name,type ,nbr_pool });
              var T = new Tournois(tournoi.id,liste_equipe,week,days,nbr_pool);
              await T.creer_matchs();
              return res.json(tournoi);
            } catch (error) {
              console.log(error);
              res.statusCode=500;
              return res.json({ statusCode: 500, error: "Something went wrong" });
            }
          }
      });
  } else {
      return res.status(401).json('token_required');
  }
  
});

//Créer_ajuster
app.post("/tournoi/createAJ", async (req, res) => {
  const { name, type, liste_equipe, week, days, num_pools } = req.body;

  let token = req.headers['x-access-token'] || req.headers['authorization'];
  if (!!token && token.startsWith('Bearer ')) {
      token = token.slice(7, token.length);
  }

  if (token) {
      jwt.verify(token, process.env.TOKEN_SECRET, async (err, decoded) => {
          if (err) {
              return res.status(401).json('No authorized');
          } else {
              try {
                  const tournoi = await Tournoi.create({ name, type });
                  var T = new Tournois(tournoi.id, liste_equipe, week, days, num_pools);
                  await T.creer_matchs();
                  return res.json(tournoi);
              } catch (error) {
                  console.log(error);
                  res.statusCode = 500;
                  return res.json({ statusCode: 500, error: "Something went wrong" });
              }
          }
      });
  } else {
      return res.status(401).json('token_required');
  }
});


//Mise à jour
app.put("/tournoi/update", async(req,res)=>{
  const {id,name,type  } = req.body;
  let token = req.headers['x-access-token'] || req.headers['authorization'];
    if (!!token && token.startsWith('Bearer ')) {
        token = token.slice(7, token.length);
    }
    
    if (token) {
      jwt.verify(token, process.env.TOKEN_SECRET, async(err, decoded) => {
          if (err) {
              return res.status(401).json('No authorized');
          } else {
            try {
              const tournoi = await Tournoi.update({ id, name, type },
                {
                  where: {
                    id
                  },
                });
              return res.json({
                statusCode: 200,
                message: `match with id: ${id} is modify successfully`,
              });
            } catch (error) {
              console.log(error);
              return res.json({ statusCode: 500, error: "Something went wrong" });
            }
          }
      });
  } else {
      return res.status(401).json('token_required');
  }
  
});
//getAllTournoi
app.get("/tournoi/all", async(req,res) =>{
  var tournoi = await Tournoi.findAll();
  if (!tournoi) {
    res.statusCode=404;
    return res
      .json({ statusCode: 404, error: "tournoi Does not exist" });
  }
  
  return res.json(tournoi);

});
//find Tournoi by id
app.get("/tournoi/:id", async(req,res) =>{
  let id = req.params.id;
  var tournoi = await Tournoi.findByPk(id);
  if (!tournoi) {
    return res
      .json({ statusCode: 404, error: "Tournoi Does not exist" });
  }
  
  return res.json(tournoi);

});
//delette tournoi
app.delete("/tournoi/delette/:id" ,async (req,res)=>{
  let id = req.params.id;
  let token = req.headers['x-access-token'] || req.headers['authorization'];
    if (token && token.startsWith('Bearer ')) {
        token = token.slice(7, token.length);
    }
    
    if (token) {
      jwt.verify(token, process.env.TOKEN_SECRET, async(err, decoded) => {
          if (err) {
              res.status=401;
              return res.json('No authorized');
          } else {
            try {
              var tournoi = await Tournoi.findByPk(id);
              if (!tournoi) {
                res.statusCode = 404;
                return res.json({ statusCode: 404, error: "Tournoi Does not exist" });
              }
              await Tournoi.destroy({
                where: { id },
              });
              await Match.destroy({
                where: { id_tournoi:id },
              });
              await Pool.destroy({
                where: { idtournoi:id },
              });
              return res.json({
                statusCode: 200,
                message: `tournoi with id: ${id} is deleted successfully`,
              });
            } catch (error) {
                res.statusCode=500;
                return res.json({ statusCode: 500, error: "Something went wrong" });
            }
          }
      });
  } else {
      res.status=401;
      return res.json('token_required');
  }
  
   
});
//#endregion

//#region pool
app.post("/pool/create", async(req,res)=>{
  const { name,idtournoi,idequipe,point } = req.body;

  let token = req.headers['x-access-token'] || req.headers['authorization'];
    if (!!token && token.startsWith('Bearer ')) {
        token = token.slice(7, token.length);
    }
    
    if (token) {
      jwt.verify(token, process.env.TOKEN_SECRET, async(err, decoded) => {
          if (err) {
              return res.status(401).json('No authorized');
          } else {
            try {
              const tournoi = await Pool.create({ name,idtournoi,idequipe,point });
              //const match = tourservice.generer_matchs();
              return res.json(tournoi);
            } catch (error) {
              console.log(error);
              res.statusCode=500;
              return res.json({ statusCode: 500, error: "Something went wrong" });
            }
          }
      });
  } else {
      return res.status(401).json('token_required');
  }
  
});

app.put("/pool/update", async(req,res)=>{
  const {id,name,idtournoi,idequipe,point } = req.body;
  let token = req.headers['x-access-token'] || req.headers['authorization'];
    if (!!token && token.startsWith('Bearer ')) {
        token = token.slice(7, token.length);
    }
    
    if (token) {
      jwt.verify(token, process.env.TOKEN_SECRET, async(err, decoded) => {
          if (err) {
              return res.status(401).json('No authorized');
          } else {
            try {
              const pool = await Pool.update({ id, name,idtournoi,idequipe,point },
                {
                  where: {
                    id
                  },
                });
              return res.json({
                statusCode: 200,
                message: `match with id: ${id} is modify successfully`,
              });
            } catch (error) {
              console.log(error);
              return res.json({ statusCode: 500, error: "Something went wrong" });
            }
          }
      });
  } else {
      return res.status(401).json('token_required');
  }
  
});

//getAllPoll By id tournoi
app.get("/pool/all/:id", async(req,res) =>{
  let id = req.params.id
  var pool = await Pool.findAll({where:{
    idtournoi:id
  }});
  if (!pool) {
    res.statusCode=404;
    return res
      .json({ statusCode: 404, error: "tournoi Does not exist" });
  }
  
  return res.json(pool);

});
//find pool by id
app.get("/pool/:id", async(req,res) =>{
  let id = req.params.id;
  var pool = await Pool.findByPk(id);
  if (!pool) {
    return res
      .json({ statusCode: 404, error: "Tournoi Does not exist" });
  }
  
  return res.json(pool);

});
//#endregion

//#region Echo bd
bd.sequelize.sync().then((req) => {
    app.listen(3001, () =>{
        console.log("serveur en marche "+bd.state);
    });
});
//#endregion
