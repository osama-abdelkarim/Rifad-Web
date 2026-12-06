# تشغيل متجر رِفاد على VPS

هذه الحزمة تشغّل تطبيق المتجر `apps/web` داخل Docker. بيانات الحسابات والطلبات محفوظة في Supabase، وملف Excel المحلي يبقى نسخة احتياطية.

## قبل التشغيل

- VPS يعمل بـ Ubuntu، مع Docker Engine و Docker Compose plugin.
- اربط سجل DNS من نوع `A` للدومين إلى عنوان الـ VPS.
- شغّل ملف الترحيل `supabase/migrations/20261206154700_create_store_tables.sql` من Supabase SQL Editor.
- أضف بيانات Supabase ومفتاح الجلسات إلى `.env` قبل تشغيل التطبيق.
- افتح منافذ SSH و HTTP و HTTPS في جدار الحماية. المنفذ 3000 مربوط محليًا فقط ويُمرّر عبر Nginx.

## إعداد وتشغيل التطبيق

1. ثبّت Docker و Compose plugin على Ubuntu:

   ```sh
   sudo apt update
   sudo apt install -y ca-certificates curl
   sudo install -m 0755 -d /etc/apt/keyrings
   sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
   sudo chmod a+r /etc/apt/keyrings/docker.asc
   echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "${UBUNTU_CODENAME:-$VERSION_CODENAME}") stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
   sudo apt update
   sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
   ```

2. فك ضغط الحزمة على الـ VPS وادخل إلى مجلد المشروع.
3. أنشئ ملف الإعدادات:

   ```sh
   cp deploy/.env.example .env
   nano .env
   ```

4. غيّر `NEXT_PUBLIC_SITE_URL` إلى رابط الدومين الحقيقي. أنشئ سرًا خاصًا للجلسات بالأمر:

   ```sh
   openssl rand -hex 32
   ```

   ضع الناتج في `AUTH_SECRET` داخل `.env`. املأ أيضًا `NEXT_PUBLIC_SUPABASE_URL` و `SUPABASE_SERVICE_ROLE_KEY`. لا تشارك المفتاح السري ولا ترفعه إلى GitHub.

5. من مجلد المشروع على الـ VPS شغّل:

   ```sh
   docker compose up -d --build
   docker compose logs -f web
   ```

## ربط الدومين بـ Nginx و HTTPS

عدّل `server_name` في `deploy/nginx.conf` إلى الدومين الحقيقي، ثم على الـ VPS:

```sh
sudo apt install -y nginx certbot python3-certbot-nginx
sudo cp deploy/nginx.conf /etc/nginx/sites-available/rifad
sudo ln -s /etc/nginx/sites-available/rifad /etc/nginx/sites-enabled/rifad
sudo nginx -t
sudo systemctl reload nginx
```

بعدها ثبّت Certbot على Ubuntu وأصدر شهادة:

```sh
sudo certbot --nginx -d your-domain.example -d www.your-domain.example
```

استبدل أسماء الدومين بالأسماء الفعلية. بعد تغيير `NEXT_PUBLIC_SITE_URL` أو إعدادات البناء، أعد البناء:

```sh
docker compose up -d --build
```

## ملف Excel القديم

ملف Excel لا يُستخدم وقت التشغيل بعد هذا التغيير. استورده إلى Supabase مرة واحدة باستخدام `apps/web/scripts/import-excel-to-supabase.mjs`، واحتفظ بالملف الأصلي كنسخة احتياطية.
