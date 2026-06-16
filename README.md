<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/a5c0deca-4bc7-4219-bb7a-86ff56d005cc

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Deploy to Vercel

This project already includes [vercel.json](vercel.json) so Vercel can build the app with Vite and keep client-side routes working.

1. Push the repository to GitHub, GitLab, or Bitbucket.
2. Import the project in Vercel.
3. Use these settings if Vercel does not auto-detect them:
   - Build Command: `npm run build`
   - Output Directory: `dist`
4. Add your environment variables in Vercel, including `GEMINI_API_KEY` if the app needs it.

## Custom Domain on Hostinger

To use the new domain `s-des.my.id` registered in Hostinger, add the domain in Vercel first, then update DNS in Hostinger:

1. In Vercel, go to your project settings and add the custom domain.
2. In Hostinger DNS, point the apex domain to Vercel with an `A` record:
   - Host: `@`
   - Points to: `76.76.21.21`
3. Add a `CNAME` record for `www`:
   - Host: `www`
   - Points to: `cname.vercel-dns.com`
4. If you want both `s-des.my.id` and `www.s-des.my.id` to work, keep both records active in Hostinger.
5. If you want `www` to redirect to the root domain, configure the redirect in Vercel.
6. Wait for DNS propagation and verify the domain in Vercel.

## Recommended Setup for `s-des.my.id`

For this project, the simplest setup is:

1. Root domain: `s-des.my.id`
2. Optional alias: `www.s-des.my.id`
3. Deployment target: Vercel
4. DNS provider: Hostinger
5. SPA routing: handled by `vercel.json`
