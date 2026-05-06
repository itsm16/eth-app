import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import authRoutes from './modules/auth/auth.route.js';
import projectRoutes from './modules/project/project.route.js';

const PORT = process.env.PORT || 3000;

const app = express()

// middlewares
app.use(cookieParser())
app.use(cors({origin: "http://localhost:5173", credentials: true}))
app.use(express.json())
app.use(express.urlencoded({extended: true}))

// routes
app.use("/api/auth", authRoutes)
app.use("/api/projects", projectRoutes)

app.get("/", (req, res)=>{
    res.json({
        status: "ok"
    })
})

app.listen(PORT, ()=> {console.log("running on " + PORT)})
