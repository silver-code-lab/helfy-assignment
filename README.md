# HelFy Assignment – Distributed CDC System

This repository contains an end-to-end microservice-style system demonstrating **real-time data streaming** using **TiDB + TiCDC + Kafka** integrated with a **Node.js backend**, **Python consumer**, and **static web client**, all orchestrated via **Docker Compose**.

---

### ⚙️ Technologies

| Layer | Technology |
|-------|-------------|
| Database | TiDB (PD + TiKV + TiDB server) |
| CDC Stream | TiCDC |
| Message Broker | Apache Kafka + Zookeeper |
| API | Node.js (Express + MySQL2 + JWT-style token auth) |
| Frontend | NGINX + Static HTML/JS client |
| Consumer | Python (kafka-python) |
| Orchestration | Docker Compose |

---

### 🧩 Features

- Automatic database initialization (schema + admin user seed)  
- TiCDC replicating table changes to Kafka topic `tidb.appdb.users`  
- Kafka consumer processing and logging messages  
- REST API with `/login` and `/me` endpoints  
- Frontend client for simple authentication test  
- Single-command startup via Docker Compose

---

### 🚀 Quick Start

```bash
git clone https://github.com/<your-username>/helfy-assignment.git
cd helfy-assignment
docker compose up --build
