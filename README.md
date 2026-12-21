# IT Support Ticketing System

A full-stack IT support platform for managing support tickets, customers, agents, and conversations in one place. It uses a Spring Boot microservice backend, an Angular 20 frontend, and runs on AWS EKS with Terraform and GitHub Actions.

## Screenshots

<table>
  <tr>
    <td width="50%"><img src="images/tickets-list.png" alt="Support tickets dashboard"><br><sub><b>Tickets</b> — search, filter, and manage support requests</sub></td>
    <td width="50%"><img src="images/ticket-detail.png" alt="Ticket details"><br><sub><b>Ticket details</b> — status workflow, priority, and agent assignment</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="images/chat.png" alt="Ticket chat"><br><sub><b>Live chat</b> — real-time messaging with file attachments</sub></td>
    <td width="50%"><img src="images/ticket-agent.png" alt="Dashboard and AI agent"><br><sub><b>Dashboard &amp; AI agent</b> — system overview with an AI assistant</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="images/login.png" alt="Login screen"><br><sub><b>Sign in</b> — role-based access for admins, agents, and customers</sub></td>
    <td width="50%"></td>
  </tr>
</table>

More UI screenshots are available in [`images/`](images/).

## Features

- **Role-based access** — Admin, Agent, and Customer views with protected routes and permissions.
- **Ticket workflow** — Clear status transitions: `OPEN → IN_PROGRESS → RESOLVED → CLOSED`.
- **Real-time chat** — WebSocket/STOMP conversations with typing indicators and attachments.
- **AI assistant** — Ticket-aware assistant with streaming responses, powered by Spring AI and Google Gemini.
- **Notifications** — Email and in-app notifications driven by Kafka events.
- **File storage** — S3-backed uploads for avatars, company logos, ticket attachments, and chat files.
- **User & company management** — Manage customers, support agents, and organizations from one dashboard.

## Tech Stack

| Layer | Technologies |
|---|---|
| **Backend** | Java 17, Spring Boot 3, Spring Cloud (Config, Gateway, Eureka), Spring Security + JWT, Spring Kafka, Spring AI |
| **Frontend** | Angular 20, TypeScript, Tailwind CSS, Angular Material, STOMP/WebSocket, ApexCharts |
| **Data & messaging** | PostgreSQL 16 (Amazon RDS), Apache Kafka (KRaft), Amazon S3 |
| **Infrastructure & CI/CD** | Terraform, AWS EKS, ECR, ALB, CloudFront, Route 53, ACM, Docker, Kustomize, GitHub Actions |

## How It Fits Together

The Angular app talks to the backend through an API gateway. Core services keep their own PostgreSQL databases and exchange events over Kafka. The notification service handles email and in-app updates, while the agent server provides AI assistance for tickets.

| Service | Port | Responsibility |
|---|---|---|
| `config-server` | 8888 | Centralized Spring Cloud configuration |
| `discovery-server` | 8761 | Service registry (Eureka) |
| `api-gateway` | 8080 | Request routing to backend services |
| `user-service` | 4000 | Authentication, users, roles, companies |
| `ticket-service` | 4001 | Ticket lifecycle, attachments, status workflow |
| `chat-service` | 4003 | Real-time conversations and messages |
| `notification-service` | 4002 | Email and in-app notifications |
| `agent-server` | 4004 | AI ticket assistant |

## Project Structure

```
.
├── client/         Angular frontend + frontend infrastructure
├── server/         Spring Boot microservices and local Docker Compose
├── infra/          Terraform for VPC, EKS, RDS, ECR, S3, and IAM
├── manifests/      Kubernetes manifests, Kustomize, and deploy scripts
├── docs/           Demo guide, slides, and deployment notes
├── images/         UI screenshots
└── .github/        GitHub Actions workflows
```

## Getting Started

Prerequisites: Docker, Node.js, and npm. Java 17 is only needed if you run the services outside Docker.

### Backend

```bash
cd server
cp .env.example .env    # adjust local values if needed
docker compose -f docker-compose.local.yml up -d
```

### Frontend

```bash
cd client
npm install
npm start
```

Open [http://localhost:4200](http://localhost:4200). The app reads its API URL from `client/src/environments/environment.ts`.

## Deployment

- **Infrastructure:** Terraform configs are in `infra/` (backend) and `client/infra/` (frontend hosting).
- **Kubernetes:** Manifests live in `manifests/`; deploy with `cd manifests && ./deploy-to-eks.sh`.
- **Secrets:** Copy `manifests/secrets.yaml.template` to `manifests/secrets.yaml` (ignored by git) and fill in your values. Generate `JWT_SECRET` with `openssl rand -base64 48`.
- **CI/CD:** `.github/workflows/build-and-deploy.yml` builds changed services, pushes images to ECR, and deploys to EKS.

This repository uses placeholder infrastructure values (account IDs, domains, bucket names, certificate IDs). Replace them with your own before deploying, and never commit real credentials or Terraform state.

## Documentation

- [Documentation index](docs/README.md)
- [Demo guide](docs/DEMO_GUIDE.md)
- [Deployment summary](docs/DEPLOYMENT_SUMMARY.md)
- [Step-by-step deployment](manifests/STEP_BY_STEP_DEPLOYMENT.md)
- [ALB ingress setup](manifests/ALB_INGRESS_SETUP_GUIDE.md)

## Security

- Passwords are hashed with BCrypt; sessions use signed JWT tokens with role claims.
- Secrets are provided through environment variables and Kubernetes Secrets — nothing sensitive is committed.
- Infrastructure uses isolated VPC networking, encrypted RDS storage, HTTPS via ACM/ALB, and private ECR image scanning.

## Author

**Mohammed Bourhym** — [GitHub](https://github.com/MohammedBourhym)
