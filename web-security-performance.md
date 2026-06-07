# Website Security & Performance Best Practices

## 1. Website Security Best Practices  

### Critical Security Measures (Priority Order)  

1. **HTTPS (SSL/TLS)**  
   - Enforce HTTPS to encrypt data in transit.  
   - Use tools like Let’s Encrypt for free certificates.  
   - Redirect HTTP → HTTPS via server config (e.g., HSTS).  

2. **Secure Authentication**  
   - **Strong Password Policies**: Minimum length (12+), complexity.  
   - **Multi-Factor Authentication (MFA)**: Require for admin/sensitive actions.  
   - **Brute Force Protection**: Rate-limiting, CAPTCHA.  

3. **Input Validation & Sanitization**  
   - Prevent XSS/SQLi by sanitizing user inputs (frontend + backend).  
   - Use parameterized queries (SQL) and escape outputs (HTML/JS).  

4. **CORS & CSRF Protection**  
   - Restrict CORS to trusted domains only.  
   - Use CSRF tokens for state-changing requests.  

5. **Security Headers**  
   - Add HTTP headers:  
     ```http
     Content-Security-Policy (CSP)  
     X-Frame-Options: DENY  
     X-Content-Type-Options: nosniff  
     Strict-Transport-Security (HSTS)  
     ```  

6. **Dependency Management**  
   - Regularly update npm/pip/etc. packages (`npm audit`, `dependabot`).  
   - Remove unused dependencies.  

7. **Rate Limiting**  
   - Protect APIs/auth endpoints from abuse (e.g., `express-rate-limit`).  

8. **Error Handling**  
   - Avoid exposing stack traces (use generic error pages in production).  

9. **File Uploads**  
   - Validate file types, scan for malware, store outside web root.  

10. **Regular Security Audits**  
    - Automated scans (OWASP ZAP, Snyk) + manual penetration testing.  

---

## 2. Website Performance Best Practices  

### High-Impact Optimizations (Priority Order)  

1. **Optimize Images**  
   - Use modern formats (WebP/AVIF).  
   - Compress (e.g., `sharp`, Squoosh).  
   - Serve responsive images (`srcset`, `sizes`).  

2. **Lazy Loading**  
   - Defer offscreen images/iframes (`loading="lazy"`).  
   - Lazy-load non-critical JS (`IntersectionObserver`).  

3. **Minify & Bundle Assets**  
   - Minify CSS/JS (Terser, CSSNano).  
   - Bundle with Vite/Rollup/Webpack (reduce HTTP requests).  

4. **Caching Strategies**  
   - **Browser Cache**: Set `Cache-Control` headers for static assets.  
   - **CDN**: Use Cloudflare/AWS CloudFront for global caching.  

5. **Code Splitting**  
   - Split JS by routes (Vue/React lazy imports: `() => import('./Component.vue')`).  

6. **Critical Rendering Path**  
   - Inline critical CSS.  
   - Defer non-critical JS (`defer`, `async`).  

7. **Server Optimization**  
   - Enable Gzip/Brotli compression.  
   - Use HTTP/2 or HTTP/3 (QUIC).  

8. **Database Queries**  
   - Optimize queries (indexes, avoid `SELECT *`).  
   - Cache frequent queries (Redis).  

9. **Reduce Third-Party Scripts**  
   - Audit analytics/ads scripts; load asynchronously.  

10. **Performance Monitoring**  
    - Tools: Lighthouse, WebPageTest, Sentry.  
    - Set up RUM (Real User Monitoring).  

---

### Quick Checklist  
| Security                          | Performance                      |  
|-----------------------------------|----------------------------------|  
| ✅ HTTPS + HSTS                   | ✅ Image Optimization           |  
| ✅ MFA + Rate Limiting           | ✅ Lazy Loading                 |  
| ✅ CSP Headers                   | ✅ Code Splitting               |  
| ✅ Dependency Updates            | ✅ Caching (CDN/Browser)       |  
