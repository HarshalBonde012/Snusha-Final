# SNUSHA merged dashboard

This project combines the original SNUSHA application with the dashboard UI refresh.

## Source of truth
- Application logic, backend, API routes, database, ML pipeline, forecast calculations, supplier scoring, data processing and existing functional frontend components are retained from `snusha.zip`.
- The visual system, page descriptions, navigation clarity and overview visual styling are taken from `snusha-dashboard-ui-refresh.zip`.
- No business calculations, API contracts, schemas or model logic were intentionally changed as part of this merge.

## Run locally
1. Start the backend using the original SNUSHA instructions in `README.md`.
2. In a second terminal:
   ```cmd
   cd frontend
   npm install
   npm run dev
   ```

Do not commit `.env` secrets. Use `.env.example` and configure local credentials separately.
