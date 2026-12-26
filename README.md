# Nigel Gabriel Morais: portfolio

My portfolio site, with three projects you can try in the page: **Rally**, **ClinicConnect** and **Securify**.

Built with React, TypeScript, Vite and Three.js.

## Run it

You need Node 22.

```
npm install
npm run dev
```

`npm run build` type-checks the code and writes the finished site to `dist/`.

## Where things are

| Path | What it holds |
|---|---|
| `src/data.ts` | Almost all the text on the site |
| `src/components` | The page sections and the project demos |
| `src/site.css` | Colours, type and layout |
| `api/contact.ts` | Sends contact form messages, on the server |
| `vercel.json` | Security headers used on the live site |

## Contact form

The form needs two settings on the host: `RESEND_API_KEY`, and `CONTACT_TO` for the address that receives messages. Never commit their values. Without them, or when running locally, the form says so and points to LinkedIn.

Product logos in the skills section belong to their owners.
