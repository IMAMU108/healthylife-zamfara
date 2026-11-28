# HealthyLife Zamfara

**Live App:** [https://healthylife-zamfara.vercel.app](https://healthylife-zamfara.vercel.app)

<p align="justify">
  <strong>HealthyLife Zamfara</strong> is a bilingual (English & Hausa), AI-powered digital health and wellness platform serving communities across Zamfara State and Northern Nigeria. It combines intelligent health assistance, health education, hospital directories, emergency support, first aid, medicine information, BMI tracking, cognitive wellness through <strong>TUNANI</strong>, and family care through <strong>ZUMUNCI</strong>. With Light and Dark modes, offline accessibility, and zero-login access, it makes essential health resources accessible to everyone.
</p>
---

## Core Modules

1. **HealthyLife AI Assistant & Public Health Hub**
   - Bilingual (`EN` / `HA`) health guidance scoped to Zamfara public health priorities (malaria, cholera, typhoid, meningitis, antenatal care, child immunization, Harmattan wellness, and local nutrition such as *Zogale*, *Gero*, *Dawa*, *Wake*, and *Gyada*).
   - **3-Tier AI Inference Cascade:** Meta Llama (OpenAI-compatible endpoint) $\rightarrow$ Google Gemini fallback (`@google/genai`) $\rightarrow$ deterministic offline Zamfara health knowledge base (`zamfara-offline-v4`).
   - Includes browser text-to-speech read-aloud, Markdown transcript export, hospital directory, first-aid guides, and **112** emergency referrals.

2. **TUNANI — Cognitive Engagement & Brain Wellness**
   - Bilingual riddles (*Kacici-kacici*), pattern, memory, and word challenges paired with daily brain-health tips (hydration, sleep hygiene, and local brain-nourishing foods).
   - Uses anonymous browser tokens (`localStorage`) + Supabase progress syncing (`user_brain_progress`) so users build streaks without creating passwords.

3. **ZUMUNCI — Connected Lives & Family Care**
   - Frictionless family care circles using 6-character invite codes (includes demo circle `ZAM202`).
   - Supports daily mood/wellness check-ins, shared medication and hydration reminders, and bilingual Hausa stories with family reflection prompts.

4. **Health Library:** Health articles, education, disease prevention, nutrition, and wellness resources.

5. **Hospital Directory:** Healthcare facilities across Zamfara State, organised by LGAs.

6. **Emergency Hub:** Emergency guidance, referrals, and 112 information.

7. **First Aid:** Practical first-aid guides and emergency instructions.

8. **Medicines:** Medicine information and responsible-use guidance.

9. **Health Campaigns:** Community health awareness and disease prevention.

10. **BMI Tracker:** Body Mass Index calculation and health interpretation.

11. **Bilingual Support:** Seamless English and Hausa language switching

12. **Light & Dark Mode:** Eye-friendly themes with saved appearance preferences.
13. **Accessibility:** Offline support, mobile responsiveness, low-bandwidth optimisation, and zero-login access.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, React Router v7, Lucide Icons, Motion
- **Backend & Serverless API:** Node.js + Express (`server.ts`, `/api/*`) configured for Vercel (`vercel.json`)
- **Database:** Supabase (PostgreSQL with Row Level Security) + `localStorage` offline/demo fallbacks
- **AI Providers:** Meta Llama API / OpenAI-compatible providers & Google Gemini (`@google/genai`)

---

## Local Setup & Installation

### 1. Clone and Install Dependencies
```bash
git clone [https://github.com/IMAMU108/healthylife-zamfara.git](https://github.com/IMAMU108/healthylife-zamfara.git)
cd healthylife-zamfara
npm install
