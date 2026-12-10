# public_website

Personal and professional website: a showcase of professional work on one side, and a personal outlet (code, side projects, writing) on the other.

Built with Next.js 15 (App Router), React 19, Tailwind CSS 4 and Framer Motion. Hosted on AWS Amplify.

## Where things live

| What | File |
| --- | --- |
| Name, bio, experience, projects, skills | `src/content/profile.ts` |
| Substack, LinkedIn, GitHub, email, site URL | `src/content/site.ts` |
| Short posts written on this site | `content/posts/*.md` |
| Resume PDF | `public/resume.pdf`, then set `resumePath` in `site.ts` |

Anything marked `TODO` in `profile.ts` is a placeholder.

## Pages

- `/` Professional: hero, about, selected work with filters, experience timeline, capabilities, recent writing, contact form.
- `/work/[slug]` A case study for each project.
- `/personal` Public GitHub repositories (live), latest writing, Substack subscribe, LinkedIn.
- `/writing` Everything written: Substack essays plus local notes, newest first.
- `/writing/[slug]` A local note, with a LinkedIn share button.

## Outside services

- **Substack.** Set `substackUrl` in `src/content/site.ts`. The site reads the publication's public RSS feed (`/feed`) and refreshes it hourly, and shows Substack's subscribe form. No API key needed.
- **LinkedIn.** Set `linkedinUrl` for the profile link. Case studies and notes have a "Share on LinkedIn" button. To feature specific LinkedIn posts, paste their embed URLs into `linkedinEmbeds`. (LinkedIn does not offer an API for pulling your posts onto another site, so featured posts are picked by hand.)
- **GitHub.** Public repositories for `githubUser` are pulled from the GitHub API hourly. Optionally set a `GITHUB_TOKEN` environment variable in Amplify to raise the rate limit.

## Run it locally

Needs Node.js 20 or newer (22 recommended).

```bash
npm install
npm run dev
```

Then open http://localhost:3000. `npm run build` checks that a production build succeeds.

## Deploy on AWS Amplify

1. In the AWS console, open **AWS Amplify** and choose **Create new app**.
2. Pick **GitHub**, authorize AWS, then choose the `public_website` repository and the `main` branch.
3. Amplify detects Next.js and uses `amplify.yml` from this repo. Keep the defaults and choose **Save and deploy**.
4. Every push to `main` now builds and deploys automatically.
5. To use your own domain, open **Hosting → Custom domains** in the app. Then update `url` in `src/content/site.ts`.

## Contact form

Submissions are validated and written to the server log (CloudWatch Logs on Amplify). Sending them as email through Amazon SES is the planned next step.
