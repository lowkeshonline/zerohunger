# Project Context

## Project Context (Concise & Clear)

You are building a food sharing platform where people with excess food (donors) can connect with people who need it (receivers).

## Core Idea

Reduce food waste by enabling real-time, trust-based food sharing between donors and receivers.

## System Overview

🖥️ Frontend — React

User signup/login (Donor / Receiver)
Feed of available food posts
Claim button for receivers
Dashboard for donors to manage claims

🛠️ Backend — Node.js + Express

Authentication (JWT-based)
Food post creation & management
Claim request system
Approval workflow
Role-based access (Donor / Receiver)

🗄️ Database — MongoDB

Users (role: donor/receiver)
FoodPosts (status: available/claimed/completed)
Claims (status: pending/approved/rejected)

🔄 Core Flow

User signs up as donor or receiver
Donor creates a food post
Receiver browses feed
Receiver claims a post
Donor approves a claim
Receiver sees pickup details
Donor marks post as completed

🎯 Key Features

Role-based system
Real-time-like claim flow
Controlled visibility (limited → full details after approval)
Simple state transitions (post + claim)

🧭 Mental Model

This system is essentially:

A state machine connecting users via food posts

Post: available → claimed → completed
Claim: pending → approved/rejected

## Added extra features

### Location based feed for receiver

1. The receiver should select their city(in a dropdown that displays all the cities in india) to get the posts on his feed related to that city. (Same applies for donor's posts feed as well)

2. The posts should appear based on the user's selected city region
