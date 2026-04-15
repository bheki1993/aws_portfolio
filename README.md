# Bhekumuzi Sodinga — Portfolio Website

> AWS Cloud & Data Professional | Hosted on S3 + CloudFront

A modern, responsive portfolio website built with plain HTML, CSS, and JavaScript —
no frameworks, no build tools, production-ready for AWS S3 static hosting.

---

## Folder Structure

```
portfolio/
├── index.html          # Main HTML — all sections and content
├── style.css           # All styles — CSS custom properties, responsive
├── script.js           # Interactions: nav, animations, typewriter, ripple
├── images/
│   ├── profile.jpg          ← Replace with your real photo
│   └── Bhekumuzi_Sodinga_CV.pdf  ← Add your CV PDF here
└── README.md
```

---

## Personalise Before Deploying

Open each file and update the placeholder values:

| File         | What to update |
|--------------|----------------|
| `index.html` | Email address, phone number, LinkedIn URL, GitHub URL |
| `index.html` | Project GitHub/demo links (search for `href="#"`) |
| `index.html` | Certification statuses once earned |
| `images/`    | Replace `profile.jpg` with your actual headshot (square, min 400×400px) |
| `images/`    | Add `Bhekumuzi_Sodinga_CV.pdf` for the Download CV button |

---

## AWS S3 Static Website Hosting — Step-by-Step

### Prerequisites
- AWS account (free tier is sufficient)
- AWS CLI installed and configured (`aws configure`)
- A domain name (optional but recommended — buy via Route 53)

---

### Step 1 — Create an S3 Bucket

```bash
# Replace "my-portfolio-bucket" with a globally unique name (e.g. bhekumuzi-sodinga-portfolio)
aws s3 mb s3://my-portfolio-bucket --region eu-west-1
```

Or via the AWS Console:
1. Go to **S3 → Create Bucket**
2. Enter a unique bucket name
3. Choose your region
4. **Uncheck** "Block all public access" (we'll use CloudFront + OAC instead)
5. Click **Create Bucket**

---

### Step 2 — Upload Your Portfolio Files

**Via AWS CLI:**
```bash
cd /path/to/your/portfolio

aws s3 sync . s3://my-portfolio-bucket \
  --exclude ".git/*" \
  --exclude "README.md" \
  --exclude "*.DS_Store" \
  --cache-control "public, max-age=86400"

# Set longer cache for images and CSS (1 year)
aws s3 cp images/ s3://my-portfolio-bucket/images/ \
  --recursive \
  --cache-control "public, max-age=31536000"

aws s3 cp style.css s3://my-portfolio-bucket/style.css \
  --cache-control "public, max-age=31536000"

aws s3 cp script.js s3://my-portfolio-bucket/script.js \
  --cache-control "public, max-age=31536000"
```

**Via AWS Console:**
1. Open your bucket → click **Upload**
2. Add all files (index.html, style.css, script.js, and the images folder)
3. Click **Upload**

---

### Step 3 — Enable Static Website Hosting

1. In S3, open your bucket → **Properties** tab
2. Scroll to **Static website hosting** → click **Edit**
3. Select **Enable**
4. Set **Index document**: `index.html`
5. Set **Error document**: `index.html` (handles SPA routing)
6. Click **Save changes**

Your bucket now has an S3 website endpoint:
```
http://my-portfolio-bucket.s3-website-eu-west-1.amazonaws.com
```

> ⚠️ This URL is HTTP only. The next steps add HTTPS via CloudFront.

---

### Step 4 — Create a CloudFront Distribution

**Via AWS Console:**
1. Go to **CloudFront → Create Distribution**
2. **Origin domain**: Select your S3 bucket (choose the S3 bucket, NOT the S3 website endpoint)
3. **Origin access**: Select **Origin access control settings (recommended)**
   - Click **Create new OAC** → keep defaults → Create
4. **Default cache behaviour**:
   - Viewer protocol policy: **Redirect HTTP to HTTPS**
   - Allowed HTTP methods: `GET, HEAD`
   - Cache policy: **CachingOptimised**
5. **Settings**:
   - Default root object: `index.html`
   - If you have a domain: add it under **Alternate domain names (CNAMEs)**
   - Custom SSL certificate: select your ACM certificate (see Step 6 if you have a domain)
6. Click **Create Distribution**

**Update S3 Bucket Policy** (CloudFront will show you the policy to copy):
1. After creating the distribution, you'll see a banner: *"Update S3 bucket policy"*
2. Click **Copy policy** → go to your S3 bucket → **Permissions** → **Bucket Policy**
3. Paste the policy and **Save**

Your CloudFront URL will be something like:
```
https://d1234567890abc.cloudfront.net
```

---

### Step 5 — (Optional) Custom Domain with Route 53

If you have a domain registered in Route 53:

1. **Request ACM Certificate** (must be in `us-east-1`):
   ```bash
   aws acm request-certificate \
     --domain-name yourdomain.com \
     --subject-alternative-names www.yourdomain.com \
     --validation-method DNS \
     --region us-east-1
   ```
2. Validate via DNS: ACM gives you CNAME records — add them to Route 53
3. Once validated, add your domain to the CloudFront distribution (Step 4 → CNAMEs)
4. **Create Route 53 A record**:
   - Go to **Route 53 → Hosted Zone → your domain**
   - Create record: Type `A`, Alias = Yes, Target = your CloudFront distribution
   - Repeat for `www.yourdomain.com`

---

### Step 6 — Update Portfolio (CI/CD Tip)

Every time you update your site, re-sync to S3 and invalidate the CloudFront cache:

```bash
# Sync new files
aws s3 sync . s3://my-portfolio-bucket \
  --exclude ".git/*" --exclude "README.md"

# Invalidate CloudFront cache so visitors see changes immediately
aws cloudfront create-invalidation \
  --distribution-id YOUR_DISTRIBUTION_ID \
  --paths "/*"
```

---

### Step 7 — Set Up CloudWatch Monitoring (Optional but recommended)

1. Go to **CloudWatch → Dashboards → Create**
2. Add widgets for:
   - CloudFront: `4xxErrorRate`, `5xxErrorRate`, `Requests`
   - CloudFront: `BytesDownloaded`, `CacheHitRate`
3. Set alarms:
   - `4xxErrorRate > 5%` → SNS email notification
   - `5xxErrorRate > 1%` → SNS email notification

---

## Estimated AWS Cost

| Service | Usage | Cost |
|---------|-------|------|
| S3 | < 1 GB storage, < 10,000 requests/month | Free tier |
| CloudFront | < 1 TB data transfer, < 10M requests/month | Free tier |
| Route 53 | 1 hosted zone | $0.50/month |
| ACM | SSL certificate | Free |
| **Total** | | **~$0.50/month** |

> The CloudFront and S3 free tiers are **permanent** (not time-limited).

---

## Architecture Diagram

```
Browser
  │
  ▼
Route 53 (DNS)
  │  Alias A record
  ▼
CloudFront Distribution
  │  HTTPS only, edge cached globally
  │  Origin Access Control (OAC)
  ▼
S3 Bucket (private)
  │  index.html, style.css, script.js, images/
  ▼
CloudWatch
  │  Error rate alarms, request metrics
  ▼
SNS → Email alerts
```

---

## Technologies Used

| Layer | Technology |
|-------|-----------|
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Icons | Phosphor Icons (CDN) |
| Fonts | Syne + DM Sans (Google Fonts) |
| Hosting | AWS S3 |
| CDN | AWS CloudFront |
| SSL/TLS | AWS Certificate Manager (ACM) |
| DNS | AWS Route 53 |
| Monitoring | AWS CloudWatch |

---

## License

© 2025 Bhekumuzi Sodinga. All rights reserved.
