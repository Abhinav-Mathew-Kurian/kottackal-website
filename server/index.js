import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import mongoose from 'mongoose'
const app = express(); app.use(cors()); app.use(express.json())
const projects = [
 { id:'vericura', specialty:'HEALTHCARE / CLINICAL', name:'Vericura', year:'2026' },
 { id:'orbis', specialty:'RESEARCH / INTELLIGENCE', name:'Orbis Field', year:'2026' },
 { id:'nexus', specialty:'SYSTEMS / INFRASTRUCTURE', name:'Nexus Atlas', year:'2025' },
 { id:'quantum', specialty:'EXPERIMENTAL / COMPUTE', name:'EM Quantum', year:'Soon' }
]
app.get('/api/health', (_, res) => res.json({ ok:true }))
app.get('/api/projects', (_, res) => res.json(projects))
const port = process.env.PORT || 5000
if (process.env.MONGODB_URI) mongoose.connect(process.env.MONGODB_URI).then(()=>console.log('MongoDB connected')).catch(console.error)
app.listen(port, () => console.log(`API running at http://localhost:${port}`))
