
# RUNM8 - RUNNING APP

 - NodeJs Version 10.x
 - MySQL 8.0.22

## Installation
 - run `npm install`
 - run `cp .env.test .env`
 - configure your database in .env file
 - create database "runmate"
 - run `npm install knex -g`
 - run `knex migrate:latest`
 - seed data by running `knex seed:run`
 - run `npm test` for development use
