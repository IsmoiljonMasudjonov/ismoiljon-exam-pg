CREATE DATABASE exam_pg;

CREATE TABLE users (
    id serial not null primary key,
    email varchar(255) not null unique,
    password text not null,
    username text not null unique,
    is_admin boolean default false
);

