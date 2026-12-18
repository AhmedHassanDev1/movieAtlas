# 🎬 Movie Atlas

<p align="center"> <img src="./overview/home_banner.png" alt="Movie Atlas Banner" /> </p>

<p align="center"> <strong>Discover, Explore, and Track Movies & TV Shows Like Never Before.</strong> </p>

<p align="center"> A modern movie discovery platform built with Next.js, NestJS, Prisma, PostgreSQL, Redis  </p>

<p align="center"> <img src="https://img.shields.io/badge/Next.js-15-black" /> <img src="https://img.shields.io/badge/NestJS-11-red" /> <img src="https://img.shields.io/badge/PostgreSQL-Database-blue" /> <img src="https://img.shields.io/badge/Redis-Cache-orange" /> <img src="https://img.shields.io/badge/TypeScript-100%25-blue" /> 
<img src="https://img.shields.io/badge/TMDB-API-blue?logo=themoviedatabase" /> </p>

## 🚀 Demo

The app currently runs locally (see Installation). Production redeployment is pending: [DEPLOYMENT.md](DEPLOYMENT.md).

# ✨ Features
## 🔐 Auth System 
- Email verification using the verification code
- Login By Google 
- Create Account By Email and Password
- Auth by jwt
## 🎥 Movie & TV Discovery
- Browse trending movies and TV shows.
- Explore content by genre.
- View detailed information about titles.

## 🔎 Advanced Search
- Search movies, TV shows, actors, and genres.
- Fast search experience.

## 💖 Personalized Watchlist
- Save favorite titles.
- Manage your personal collection.

## 🎯 Interest-Based Recommendations
- Select favorite genres.
- Receive personalized recommendations.

## 🌍 Internationalization (i18n)
- Multi-language support.
- RTL & LTR support.
## ⚡ High Performance

- Server-side rendering (SSR).
- Increment server-site rendering (ISR).
- Static server-site rendering .
- Optimized API architecture.
 
## 🎬 Powered by TMDB

### Movie Atlas integrates with The Movie Database (TMDB) API to provide rich and up-to-date movie and TV show information, including:

- 🎥 Movies & TV Shows
- 🎭 Cast & Crew
- 🎬 Trailers
- 🖼️ Posters & Backdrops
- 📂 Genres
- 📺 Trending & Popular Titles

This product uses the TMDB API but is not endorsed or certified by TMDB.
## 🏗️ Architecture
- Client (Next.js)
- Server (Nestjs)
- DataBase (Postgresql)
- ORM (Prisma)
- Cache Redis
- File Storage (Cloudinery)
- Corn Job
## 🛠️ Tech Stack
### FrontEnd
- Nextjs
- Axios
- React-Query
- TypeScript
- Material UI
- Next-Intl
 
### BackEnd
- Nestjs
- Prisma
- Passportjs
- Nodemailer
- PostgreSQL
- Redis
### DevOps
- Docker
- Railway
- Vercel
- Neon 
## 📸 Screenshots
### Home Page

<p align="center"> <img src="./overview/hom_page.png" alt="Movie Atlas Banner" /> </p>

### Movie Details 

<p align="center"> <img src="./overview/movie_page.png" alt="Movie Atlas Banner" /> </p>

 ### Login Page 
<p align="center"> <img src="./overview/Login_page.png" alt="Movie Atlas Banner" /> </p>
 
 ### Signup Page 
<p align="center"><img src="./overview/signup_page.png" alt="Movie Atlas Banner" /> </p>

## ⚙️ Installation

Needs Node 22+, a PostgreSQL database (Neon), a TMDB key and SMTP credentials. Copy `server/.env.example` to
`server/.env` and `client/.env.example` to `client/.env`, then fill them in. Redis is optional: without
`CACHE_URL`, codes and logouts are kept in memory and restarting the API signs everyone out.

API (port 8000 by default; this machine's demo uses 8200, see [READINESS.md](READINESS.md)):

```cmd
cd server
npm install
npx prisma migrate deploy
npx prisma generate
npm run build
npm run start:prod
```

Web app (port 3000 by default; this machine's demo uses 3200):

```cmd
cd client
npm install
npm run build
npm start
```

A new database is empty: sign in, then `POST /api/discover/sync` with header `x-admin-key: <ADMIN_API_KEY>`.

## 🌟 Why Movie Atlas?

### Most movie platforms focus only on displaying data.

##### Movie Atlas focuses on:

- Personalized recommendations.
- Modern architecture.
- High scalability.
- Fast user experience.
- Production-ready design.

## 📈 Future Roadmap

- [ ] AI Movie Recommendations

- [ ] Social Features

- [ ] User Reviews

- [ ] Real-Time Notifications

- [ ] Mobile Application

- [ ] Recommendation Engine
   
- [ ] Advanced Search (Elastic search)

## 🤝 Contributing

### Contributions are welcome.

#### Feel free to open issues, submit pull requests, or suggest new features   

## 📜 License

This project is licensed under the MIT License.

<p align="center"> Made with ❤️ by Ahmed Hassan </p>
