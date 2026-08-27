# Morning Routine — Admin Panel

React (Vite + JavaScript) admin dashboard for the Morning Routine app.

## Setup

1. Is `admin` folder ko apne computer pe kahin bhi extract/copy karo — **backend folder ke bahar**, alag jagah (jaisa `D:\morning_routine_admin`).

2. Terminal mein is folder ke andar:
   ```bash
   npm install
   ```

3. `.env` file check karo (already bani hui hai), usme apne backend ka URL confirm karo:
   ```
   VITE_API_URL=http://localhost:5000
   ```
   Agar phone ke bajaye sirf apne laptop ke browser se test kar rahi hain, `localhost:5000` hi theek hai. Agar backend kahin aur (Railway/Render) deploy hai, wahan ka URL daal dena.

4. App run karo:
   ```bash
   npm run dev
   ```
   Terminal mein ek URL milega (jaisa `http://localhost:5173`) — usay browser mein kholo.

5. Login karo:
   - **Username:** `admin`
   - **Password:** `123456`

   (Ye backend ke `.env` mein `ADMIN_USERNAME` / `ADMIN_PASSWORD` se aata hai — agar wahan change karo tou yahan bhi wahi use hoga)

## Zaroori Baat

- Ye admin panel aapke **existing Node.js backend** se connect hota hai (`/admin/...` routes) — backend (`npm run dev`) chalta hua hona chahiye isse pehle.
- Backend mein `adminRoutes.ts`, `adminController.ts`, `adminMiddleware.ts` add karna zaroori hai (jo Claude ne pehle diya tha) — agar wo nahi kiya tou admin panel data nahi dikhayega.

## Production Ke Liye

Jab deploy karna ho:
```bash
npm run build
```
Ye `dist` folder banayega jo kisi bhi static hosting (Netlify, Vercel, ya khud backend ke `express.static` se) serve ho sakta hai.
