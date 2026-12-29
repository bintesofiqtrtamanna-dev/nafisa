# নাফিসা সিলেক্ট — Affiliate Storefront & Gmail-Locked Admin Panel

Amazon, JVZoo, AdCombo এবং WarriorPlus-এর এফিলিয়েট প্রোডাক্ট প্রদর্শনের জন্য তৈরি একটি আধুনিক ই-কমার্স স্টোর এবং সম্পূর্ণ নিরাপদ অ্যাডমিন প্যানেল।

## প্রধান বৈশিষ্ট্য

- **কিউরেটেড স্টোরফ্রন্ট:** নেটওয়ার্ক ফিল্টার (`Amazon`, `JVZoo`, `AdCombo`, `WarriorPlus`, `Other`), ক্যাটাগরি ফিল্টার, সার্চ এবং প্রোডাক্ট ডিটেইল মডাল।
- **সুরক্ষিত অ্যাডমিন প্যানেল (`/#/admin`):** শুধুমাত্র নির্ধারিত ভেরিফায়েড Gmail (`bintesofiqtrtamanna@gmail.com`) দিয়ে লগইন করা যাবে। অন্য কোনো অ্যাকাউন্ট প্রবেশ করতে পারবে না।
- **Firebase Firestore Rules:** `firestore.rules` ফাইলে অ্যাডমিন রাইট লক, পাবলিক অ্যাক্টিভ-অনলি রিড, URL স্যানিটাইজেশন এবং নিরাপদ ক্লিক ট্র্যাকিং সেট করা আছে।
- **GitHub Pages রেডি:** `.github/workflows/deploy.yml` এবং `vite.config.ts` (`base: './'`) কনফিগার করা আছে।

## ১. Firebase সেটআপ (`nafisa-fe3d1`)

1. [Firebase Console](https://console.firebase.google.com/)-এ `nafisa-fe3d1` প্রোজেক্টটি খুলুন।
2. **Authentication → Sign-in method**-এ গিয়ে **Google** চালু (Enable) করুন।
3. **Authentication → Settings → Authorized domains**-এ আপনার GitHub Pages ডোমেইন (`<username>.github.io`) যোগ করুন।
4. **Firestore Database** তৈরি করুন এবং **Rules** ট্যাবে `firestore.rules` ফাইলের সম্পূর্ণ কোড পেস্ট করে **Publish** করুন।

## ২. GitHub Pages-এ হোস্ট করার নিয়ম

1. এই প্রোজেক্টটি একটি GitHub Repository-তে পুশ করুন।
2. GitHub Repository-তে **Settings → Pages**-এ গিয়ে **Source** হিসেবে **GitHub Actions** বেছে নিন।
3. `main` ব্রাঞ্চে পুশ করার পর কয়েক মিনিটের মধ্যেই সাইটটি লাইভ হয়ে যাবে।

## লোকাল রান

```bash
npm install
npm run dev
```

প্রোডাকশন বিল্ড:

```bash
npm run build
```

> নোট: অ্যাডমিন Gmail পরিবর্তন করতে চাইলে `src/firebase.ts` ফাইলের `ADMIN_EMAIL` এবং `firestore.rules` ফাইলের ইমেইলটি একই সাথে আপডেট করে নিন।
