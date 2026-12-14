# Al Mulhim (الملهم) — Final Update & Email Setup Guide (Rocky Linux)
# دليل التحديث وإعداد البريد الإلكتروني (Rocky Linux) | Guide de mise à jour et configuration e-mail (Rocky Linux)

---

## 1. English Instructions (Rocky Linux Server Update & Email Setup)

### A. Updating the Hosted Application on Rocky Linux
1. **Back up & extract** `"final update.zip"` over the existing application directory (keeping your existing `.env.local` / `.env` and `uploads/` directory intact):
   ```bash
   cd /var/www/startup-ideas-dz   # or your app directory
   unzip -o "final update.zip" -d .
   ```
2. **Install updated dependencies** (adds `nodemailer`):
   ```bash
   npm ci
   ```
3. **Run the new database migrations** (all scripts are non-destructive and idempotent — existing startups, users, and members data will **NOT** be lost):
   ```bash
   psql "$DATABASE_URL" -f db/migrations/2026-12-12-member-profiles-projects.sql
   psql "$DATABASE_URL" -f db/migrations/2026-12-12-email-verification.sql
   # Optional: seed one secured demo account per role (admin, reviewer, team, student, teacher, mentor, founder)
   psql "$DATABASE_URL" -f db/migrations/2026-12-12-role-accounts-seed.sql
   ```
4. **Build and restart** the Next.js service on Rocky Linux:
   ```bash
   npm run build
   sudo systemctl restart almulhim   # or: pm2 restart almulhim
   ```
   *(Ensure `uploads/` is writable by the Node/systemd service user so member CVs and project images can be saved.)*

### B. Email Confirmation Setup on Rocky Linux (Automatic Behavior)
- **If SMTP is NOT configured**: The platform continues working normally — new accounts are activated immediately without email verification.
- **If SMTP IS configured**: Email confirmation is automatically enforced for new registrations (24-hour verification link + login protection + resend option). Existing accounts remain active.

To enable email confirmation on Rocky Linux:
1. **Firewall (`firewalld`)**: Ensure outbound SMTP traffic on port `587` (or `465`) is allowed, and if running a local Postfix/relay:
   ```bash
   sudo firewall-cmd --permanent --add-service=smtp
   sudo firewall-cmd --permanent --add-port=587/tcp
   sudo firewall-cmd --reload
   ```
2. **SELinux** (if enforcing and sending via local/networked MTA):
   ```bash
   sudo setsebool -P httpd_can_sendmail 1
   sudo setsebool -P httpd_can_network_connect 1
   ```
3. **DNS Records**: Configure **SPF**, **DKIM**, and **DMARC** `TXT` records for your sender domain.
4. **Environment Variables** (add to `.env.local` or `/etc/systemd/system/almulhim.service.d/override.conf`):
   ```env
   APP_PUBLIC_URL=https://<your-production-domain>
   SMTP_HOST=<smtp-server-hostname>
   SMTP_PORT=587
   SMTP_SECURE=false
   SMTP_USER=<sender-email-or-username>
   SMTP_PASS=<smtp-password>
   EMAIL_FROM="Al Mulhim <no-reply@<your-domain>.dz>"
   ```

---

## 2. Instructions en français (Mise à jour Rocky Linux & Configuration e-mail)

### A. Mise à jour de l’application sur Rocky Linux
1. **Décompressez** l’archive `"final update.zip"` dans le répertoire de l’application (en conservant `.env.local` / `.env` et le dossier `uploads/`) :
   ```bash
   cd /var/www/startup-ideas-dz   # ou votre répertoire d'application
   unzip -o "final update.zip" -d .
   ```
2. **Installez les dépendances** (ajout de `nodemailer`) :
   ```bash
   npm ci
   ```
3. **Exécutez les nouvelles migrations SQL** (scripts non destructifs et idempotents — aucune donnée existante ne sera perdue) :
   ```bash
   psql "$DATABASE_URL" -f db/migrations/2026-12-12-member-profiles-projects.sql
   psql "$DATABASE_URL" -f db/migrations/2026-12-12-email-verification.sql
   # Optionnel : créer un compte sécurisé par rôle (admin, reviewer, team, student, teacher, mentor, founder)
   psql "$DATABASE_URL" -f db/migrations/2026-12-12-role-accounts-seed.sql
   ```
4. **Compilez et redémarrez** le service sur Rocky Linux :
   ```bash
   npm run build
   sudo systemctl restart almulhim   # ou : pm2 restart almulhim
   ```
   *(Vérifiez que l’utilisateur du service possède les droits d’écriture sur le dossier `uploads/` pour les CV et images de projets.)*

### B. Configuration de la confirmation par e-mail sur Rocky Linux
- **Si le SMTP n’est PAS configuré** : le site fonctionne normalement sans blocage — les nouveaux comptes sont activés immédiatement.
- **Si le SMTP EST configuré** : la confirmation par e-mail devient obligatoire pour toute nouvelle inscription (lien valable 24 h, blocage de connexion tant que non vérifié, bouton de renvoi). Les comptes déjà existants restent actifs.

Pour activer la confirmation par e-mail sur Rocky Linux :
1. **Pare-feu (`firewalld`)** :
   ```bash
   sudo firewall-cmd --permanent --add-service=smtp
   sudo firewall-cmd --permanent --add-port=587/tcp
   sudo firewall-cmd --reload
   ```
2. **SELinux** (si actif en mode `Enforcing`) :
   ```bash
   sudo setsebool -P httpd_can_sendmail 1
   sudo setsebool -P httpd_can_network_connect 1
   ```
3. **DNS** : configurez les enregistrements **SPF**, **DKIM** et **DMARC**.
4. **Variables d’environnement** (dans `.env.local` ou votre unité `systemd`) :
   ```env
   APP_PUBLIC_URL=https://<votre-domaine>
   SMTP_HOST=<hote-smtp>
   SMTP_PORT=587
   SMTP_SECURE=false
   SMTP_USER=<compte-expediteur>
   SMTP_PASS=<mot-de-passe-smtp>
   EMAIL_FROM="Al Mulhim <no-reply@<votre-domaine>.dz>"
   ```

---

## 3. التعليمات بالعربية (تحديث المنصة على Rocky Linux وإعداد البريد الإلكتروني)

### أ. خطوات تحديث الموقع المستضاف على Rocky Linux
1. **فكّ ضغط** الحزمة `"final update.zip"` داخل مجلد التطبيق على الخادم (مع الحفاظ على ملف `.env.local` / `.env` ومجلد `uploads/` الحاليين):
   ```bash
   cd /var/www/startup-ideas-dz   # أو مسار التطبيق لديكم
   unzip -o "final update.zip" -d .
   ```
2. **تثبيت الحزم المحدّثة** (تضيف مكتبة `nodemailer`):
   ```bash
   npm ci
   ```
3. **تشغيل ملفّات الترحيل لقاعدة البيانات** (آمنة وغير مدمّرة — لن تفقدوا أي بيانات حالية):
   ```bash
   psql "$DATABASE_URL" -f db/migrations/2026-12-12-member-profiles-projects.sql
   psql "$DATABASE_URL" -f db/migrations/2026-12-12-email-verification.sql
   # اختياري: إنشاء حساب مؤمّن لكل دور (admin, reviewer, team, student, teacher, mentor, founder)
   psql "$DATABASE_URL" -f db/migrations/2026-12-12-role-accounts-seed.sql
   ```
4. **إعادة البناء وتشغيل الخدمة** على Rocky Linux:
   ```bash
   npm run build
   sudo systemctl restart almulhim   # أو: pm2 restart almulhim
   ```
   *(تأكدوا من وجود صلاحية الكتابة لمجلد `uploads/` لتمكين حفظ السير الذاتية وصور المشاريع.)*

### ب. إعداد تأكيد البريد الإلكتروني على Rocky Linux (تفعيل تلقائي)
- **في حال عدم إعداد خادم البريد (SMTP)**: يعمل الموقع بشكل طبيعي وتُفعَّل الحسابات الجديدة فوراً دون طلب تأكيد.
- **في حال إعداد خادم البريد (SMTP)**: يصبح تأكيد البريد الإلكتروني إلزامياً تلقائياً عند التسجيل (رابط صالح لمدة 24 ساعة مع إمكانية إعادة الإرسال)، وتبقى الحسابات القديمة مفعّلة.

لتفعيل تأكيد البريد على Rocky Linux:
1. **جدار الحماية (`firewalld`)**:
   ```bash
   sudo firewall-cmd --permanent --add-service=smtp
   sudo firewall-cmd --permanent --add-port=587/tcp
   sudo firewall-cmd --reload
   ```
2. **إعدادات SELinux** (عند التفعيل):
   ```bash
   sudo setsebool -P httpd_can_sendmail 1
   sudo setsebool -P httpd_can_network_connect 1
   ```
3. **سجلات DNS**: تفعيل **SPF** و **DKIM** و **DMARC** لنطاق الإرسال.
4. **متغيرات البيئة** (في `.env.local` أو إعدادات `systemd`):
   ```env
   APP_PUBLIC_URL=https://<نطاق-الموقع>
   SMTP_HOST=<عنوان-خادم-SMTP>
   SMTP_PORT=587
   SMTP_SECURE=false
   SMTP_USER=<بريد-الإرسال-أو-اسم-المستخدم>
   SMTP_PASS=<كلمة-مرور-SMTP>
   EMAIL_FROM="Al Mulhim <no-reply@<نطاق-الموقع>.dz>"
   ```
