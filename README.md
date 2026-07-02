# Jhon Kenneth Aguilar — Portfolio

Business systems developer portfolio built with **Next.js**, **TypeScript**, **Tailwind CSS**, and **Framer Motion**.

## Highlights

- One-page freelance site focused on POS, inventory, APIs, and e-learning systems
- 8 featured projects with case-study style descriptions
- Live **Chaos Pendulum** interactive demo at `/demo/chaos-pendulum`
- Mobile-responsive navigation and polished dark business aesthetic

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Before publishing

1. Update contact details in `src/lib/site.ts`
2. Add your real GitHub / LinkedIn URLs
3. Replace placeholder email
4. Deploy to Vercel:

```bash
npm run build
```

## Project structure

```
src/
  app/                 # Next.js App Router pages
  components/          # UI sections + demo
  lib/                 # Site config & project data
```

## Customize projects

Edit `src/lib/projects.ts` to update descriptions, stacks, and links as your repos go public on GitHub.
