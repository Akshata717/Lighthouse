# Lighthouse
*to remind you the light always comes back...*

Lighthouse is an AI-assisted journaling app that makes self-reflection feel more approachable.
 
I built Lighthouse to learn full-stack development and working with APIs. Journaling has always been a big part of my life and has helped me navigate life's waves. I made this to bring my journaling online and notice common CBT thinking patterns I might be falling into. It's definitely something I would use in my day to day.
 
## Features
 
- Email sign-up and sign-in
- Customizable journals with one page per day
- Writing prompts, or free writing
- AI reflections inspired by Cognitive Behavioural Therapy (CBT)
- Private data through Supabase Row Level Security
- Limit of 10 AI reflections per user per day
- Keyword-based crisis check that shows support resources instead of an AI reply
 
## Tech stack
 
React, TypeScript, Python, Vite, FastAPI, CSS, SQL, Supabase (Auth and Postgres), Gemini API
 
## Running it locally
 
1. In Supabase's SQL Editor, run `supabase/schema.sql` on a new project.
2. Create `client/.env.local`:
 
   ```
   VITE_SUPABASE_URL=
   VITE_SUPABASE_ANON_KEY=
   ```
 
3. Create `server/.env`:
 
   ```
   GEMINI_API_KEY=
   SUPABASE_URL=
   SUPABASE_ANON_KEY=
   ```
 
4. Start the server (Windows PowerShell):
 
   ```
   cd server
   python -m venv .venv
   .venv\Scripts\activate
   python -m pip install fastapi uvicorn google-genai httpx python-dotenv
   python -m uvicorn main:app --reload
   ```
 
5. In a second terminal, start the website:
 
   ```
   cd client
   npm install
   npm run dev
   ```
 
## Next steps

- [ ] Guided reflection
- [ ] Deleting journals and entries
- [ ] Password reset
- [ ] UI redesign and mobile layout
- [ ] Deployment
 
## A note on privacy and safety
 
Clicking **Reflect** sends that entry to Google's Gemini API. Lighthouse is not
therapy or a crisis service, and its keyword check will not catch everything.
This is a learning project, so please don't enter sensitive personal information.
In Canada, you can call or text 9-8-8 for suicide crisis support.
 
