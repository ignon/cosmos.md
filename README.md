# Cosmos.md

*Cosmos.md* is an online [markdown](https://en.wikipedia.org/wiki/Markdown) based [zettelkasten](https://en.wikipedia.org/wiki/Zettelkasten) note editor, inspired by Obsidian.md and Roam Research.

Live at [cosmos-md-735917670283.europe-west1.run.app](https://cosmos-md-735917670283.europe-west1.run.app). You can try it without an account, but changes are only saved after registering.

The project is my final assigment for Fullstack Open course. The assigment review by the course teacher can be read (in Finnish) from [here](https://github.com/ignon/cosmos.md/issues/1).


[Time management](https://docs.google.com/spreadsheets/d/1BbYnBnlyr6MtLwF3hq7FCEfSATc5fhPEJBBomScwkmM/edit?usp=sharing), total work time: 178 hours


## Stack

React, Apollo Client and Toast UI Editor (built with Vite) on the frontend, Apollo Server, Express and Mongoose on the backend. Both are served from one container on Google Cloud Run, with the database on MongoDB Atlas. GitHub Actions runs lint and tests and deploys pushes to master (add `#skip` to a commit message to skip deployment).

## Running locally

Requires Node 24 and MongoDB. Create `server/.env`:

```
MONGODB_URI=mongodb://localhost:27017/cosmos
JWT_TOKEN=<any random string>
DEFAULT_USER_PASSWORD=<any random string>
```

Then run `npm install && npm run dev` in `server/` and `npm install && npm start` in `client/`. The client dev server proxies `/graphql` to the API on port 4000.

Server tests: `npm test` in `server/` (uses the same `.env`, point `MONGODB_URI` at a separate test database).
