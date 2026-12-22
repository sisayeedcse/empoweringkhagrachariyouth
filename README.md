# Empowering Khagrachari Youth — Branded Project Reveal Portal

**Official Initiative:** Empowering Khagrachari Youth: Equipping Bangladeshi Youth with Future-Ready Tech Skills, Achieving Three-Zero Sustainability  
**Funding Patron:** IEEE Computer Society — Broadening Participation in Computing (2026)  
**Academic Home:** Premier University, Chattogram  
**Implementing Chapter:** IEEE Computer Society Premier University Student Branch Chapter (with IEEE PUSB)  
**Ground Partner:** Manikchari English School, Khagrachari (5-Year Partnership: 2026–2031)

## Run Locally
```powershell
python local_server.py
```
Then open `http://127.0.0.1:8080`.

## Adding Your Real Inauguration & Lab Photos
1. Drop your `.jpg` or `.png` photographs into `public/assets/gallery/` (for example `lab-room.jpg`, `solar-setup.jpg`, `inauguration-day.jpg`).
2. Add or update the `"image"` path inside `public/data/project.json` under `"gallery"`.
3. Every photo automatically appears in the interactive Bento Gallery and Cinema Lightbox with its title, date, location, and story.

## Deploy to Vercel
1. Push to GitHub or run `vercel --prod`.
2. Optional: Add `DATABASE_URL` (Neon or Supabase PostgreSQL) in **Vercel → Project Settings → Environment Variables** to persist submissions from the Connect modal in the cloud.
