# Client

Angular 20 frontend for the IT Support Ticketing System.

## Development

```bash
npm install
npm start
```

The app runs at `http://localhost:4200/` and expects the API gateway at `http://localhost:4000` (see `src/environments/environment.ts`). Production builds use the `/api-proxy` path configured in `src/environments/environment.prod.ts`.

## Build and test

```bash
npm run build    # production build in dist/
npm run watch    # development build in watch mode
npm test         # unit tests (Karma)
```

## Project structure

```
src/app/
  features/    Auth, Dashboard, Ticket, Chat, User, Profile, Settings
  layouts/     Auth layout, main layout, sidebar, header
  shared/      Models, services, shared components
src/environments/   Development and production environment config
infra/              Terraform for S3, CloudFront, Route53 and ACM
```

## Deployment

The frontend is built and deployed by GitHub Actions (`.github/workflows/deploy.yml`). Infrastructure lives in [`infra/`](./infra).

See the [project documentation](../docs/README.md) for architecture, deployment and demo guides.
