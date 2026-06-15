import axios from "axios";



import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
const pool = new Pool({ 
  connectionString: process.env.DATABASE_URL 
});

const adapter = new PrismaPg(pool);

export const prisma = new PrismaClient({ adapter });
const TMDB_ACCESS_TOKEN="REMOVED_TMDB_CREDENTIAL"
const TMDB_API_KEY="REMOVED_TMDB_CREDENTIAL"

const options = {
  method: 'GET',
  headers: {
    accept: 'application/json',
    Authorization: `Bearer ${TMDB_ACCESS_TOKEN}`
  }
};

export const tmdb = axios.create({
  baseURL: "https://api.themoviedb.org/3/",
  ...options,
  params:{
    api_key: TMDB_API_KEY
  }
});