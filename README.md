# Nigel Gabriel Morais | Portfolio

An interactive portfolio where visitors can try my projects in the page, not just read about them.

**[View the live site](https://nigelgm.vercel.app)** · [LinkedIn](https://www.linkedin.com/in/nigelmorais) · [Get in touch](https://nigelgm.vercel.app/#contact)

<a href="https://nigelgm.vercel.app">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="docs/preview-light.webp">
    <img src="docs/preview-dark.webp" alt="The top of the portfolio, with an introduction beside a table of key facts">
  </picture>
</a>

## About me

I study Information Security at the National University of Singapore, and I'm the Co-Founder and CTO of Rally. I'm looking for a **July to December 2027 internship** or a **full-time Software Engineer role**.

## Featured projects

| Project | What it does | My role | Links |
|---|---|---|---|
| **Rally** | Helps people in Singapore meet in person through small group plans | Co-Founder and CTO | [Live app](https://rally-sg.vercel.app) |
| **ClinicConnect** | Lets triage coordinators manage patients by typing or clicking | Software Engineer, in a student team | [Code](https://github.com/AY2526S2-CS2103-F11-4/tp) · [Project site](https://ay2526s2-cs2103-f11-4.github.io/tp/) |
| **Securify** | Checks Android and iOS apps for security problems | Core Developer | [See it on the site](https://nigelgm.vercel.app/#securify) |

![The Rally section, with an animated tour of the app playing in a phone](docs/rally-tour.webp)

## What's in the site

- **Animated app tour:** real Rally screens play in a phone, with scrolling, taps and typing. Visitors can pause it or jump to any step.
- **Interactive demos:** a 3D island for Rally, a patient list for ClinicConnect and a sample scan for Securify.
- **AI assistant for recruiters:** paste a job description to see where I fit, with links to the evidence, and where I don't. It also answers questions and drafts a first message for you to check and send.
- **Command menu:** press `Ctrl K` to reach any section, project or link.
- **Works for everyone:** phone and desktop layouts, light and dark themes, reduced-motion support, and a still image where 3D isn't available.
- **Loads only what's needed:** the 3D code is downloaded only when someone opens that demo.

## Tech stack

| Area | Tools |
|---|---|
| Interface | React 19, TypeScript, CSS |
| 3D | Three.js with React Three Fiber |
| Build | Vite |
| AI assistant | Claude API, with replies checked against a fixed format |
| Contact form | Resend |
| Server code | Vercel Functions |
| Hosting | Vercel, deployed on every push to `main` |

## Security

The contact form and the AI assistant are the only parts of the site that accept input, so they get the most care:

- **No secrets in the browser.** The keys and receiving address are stored only in the host's settings.
- **Limited by design.** The form sends plain text to one fixed address, so it can't be used to email anyone else. The assistant can't send messages, browse or open files.
- **Facts only.** The assistant is given the text of this site and told to use nothing else, to state gaps openly and to treat pasted text as information, not instructions.
- **Checked input.** Requests from other websites are refused, and every field is validated and limited in length.
- **Protected from flooding.** Both functions limit how often they can be used, the host's firewall adds another limit, and a hidden field in the form catches simple bots.
- **Strict headers.** A Content Security Policy lets the page load scripts and send data only to its own address.

See [`api/contact.ts`](api/contact.ts), [`api/assistant.ts`](api/assistant.ts) and [`vercel.json`](vercel.json).

## Run it locally

You need [Node.js](https://nodejs.org) 22 or newer.

```bash
git clone https://github.com/NigelGM/portfolio.git
cd portfolio
npm install
npm run dev
```

| Command | What it does |
|---|---|
| `npm run dev` | Starts the site locally and updates it as you edit |
| `npm run build` | Checks the types and builds the site into `dist/` |
| `npm run preview` | Serves the finished build |

The contact form and AI assistant don't work when run this way. They need Vercel and these settings:

| Setting | Value |
|---|---|
| `RESEND_API_KEY` | A Resend key with sending access only |
| `CONTACT_TO` | The address that receives messages |
| `ANTHROPIC_API_KEY` | A Claude API key. The assistant stays hidden until this is set and the site is rebuilt |
| `ASSISTANT_MODEL` | Optional. The Claude model to use instead of the default, such as `claude-haiku-5-5`. Claude 4.5 models don't work here |

## Project structure

```
api/assistant.ts   Answers for the AI assistant, on the server
api/contact.ts     Sends contact form messages, on the server
public/            Images, résumé and icons
src/data.ts        Almost all the text on the site
src/components/    Page sections and project demos
src/site.css       Colours, type and layout
vercel.json        Security headers and hosting settings
```

## Credits

Set in [IBM Plex](https://www.ibm.com/plex/). Logos and icons come from Simple Icons, Material Design Icons and Devicon, and logos belong to their owners.
