# LMS - Learning Management System

A simple Angular 16 login application.

## Prerequisites

- **Node.js**: Version 16.x (B-LTS)
- **npm**: Version 8.x

Check your versions:
```bash
node -v   # Should show v16.x.x
npm -v    # Should show 8.x.x
```

### Switching to Node 16.x (if using nvm-windows)

```bash
nvm install 16.20.2
nvm use 16.20.2
```

## Installation

Install project dependencies:

```bash
npm install
```

## Development Server

### How to Start

Run the development server on port 8000:

```bash
npx ng serve
```

Or use the npm script:

```bash
npm start
```

**Important:** Always use `npx ng` (not just `ng`) to ensure you're using the local Angular 16 CLI, not a globally installed version.

### How to Access

Once the server starts successfully, open your browser and navigate to:

```
http://localhost:8000
```

The application will display a login page.

### Demo Login Credentials

The login form includes mock authentication for demonstration purposes. Use these credentials:

**Email:** `admin@lms.com`  
**Password:** `password123`

> **Note:** This is a frontend-only demo. No actual backend authentication is performed. The credentials are validated in the component code for demonstration purposes only.

## Build

### Development Build

```bash
npx ng build --configuration development
```

Output will be in `dist/lms/`

### Production Build

```bash
npx ng build --configuration production
```

or simply:

```bash
npx ng build
```

## How to Run (Summary)

1. **Install dependencies**: `npm install`
2. **Start dev server**: `npx ng serve` or `npm start`
3. **Open browser**: Navigate to `http://localhost:8000`
4. **View login page**: The application launches directly to the login screen
5. **Test login**: Use email `admin@lms.com` and password `password123`

## Project Structure

```
lms/
├── src/
│   ├── app/
│   │   ├── login/              # Login component
│   │   │   ├── login.component.ts
│   │   │   ├── login.component.html
│   │   │   └── login.component.css
│   │   └── app.ts              # Root component
│   ├── index.html              # Main HTML file
│   ├── main.ts                 # Application entry point
│   └── styles.css              # Global styles
├── angular.json                # Angular CLI configuration
├── package.json                # Dependencies and scripts
└── tsconfig.json               # TypeScript configuration
```

## Troubleshooting

### Error: "Node.js version v16.20.2 detected. The Angular CLI requires..."

This means you're using the global Angular CLI (version 21+). Solution:

- Use `npx ng serve` instead of `ng serve`
- Or add `./node_modules/.bin` to your PATH temporarily

### Port 8000 already in use

Change the port in `angular.json` under `projects.lms.architect.serve.options.port` or run:

```bash
npx ng serve --port 8001
```

## Technology Stack

- Angular 16.2.12 (Node 16 compatible)
- TypeScript 5.1.6
- RxJS 7.8.x
- Standalone Components

---

## Converting to SSO (Single Sign-On)

To convert the current mock login to real SSO authentication, here's what you need to do:

### 1. Choose Your SSO Provider

Popular options:
- **OAuth 2.0 / OpenID Connect**: Google, Microsoft Azure AD, Okta, Auth0
- **SAML 2.0**: Enterprise providers (Okta, OneLogin, Azure AD)
- **Social Login**: Google, Facebook, GitHub

**Recommended for Angular:** OAuth 2.0 / OpenID Connect with PKCE flow

### 2. Required Changes

#### A. Install SSO Libraries

For **OAuth 2.0 / OpenID Connect** (most common):

```bash
npm install angular-oauth2-oidc
```

For **Auth0** (managed solution):

```bash
npm install @auth0/auth0-angular
```

For **Microsoft Azure AD**:

```bash
npm install @azure/msal-angular @azure/msal-browser
```

#### B. Backend Requirements

**You'll need a backend API** because:
- SSO tokens must be validated server-side
- Frontend-only authentication is insecure
- You need to exchange authorization codes for tokens

**Backend Stack Options:**
- Node.js + Express + passport.js
- Java Spring Boot + Spring Security OAuth2
- .NET Core + Identity Server
- Python FastAPI + python-jose

#### C. Angular Code Changes

**File: `src/app/auth/auth.config.ts`** (new file)

```typescript
import { AuthConfig } from 'angular-oauth2-oidc';

export const authConfig: AuthConfig = {
  issuer: 'https://your-sso-provider.com',
  redirectUri: window.location.origin,
  clientId: 'your-client-id',
  responseType: 'code',
  scope: 'openid profile email',
  showDebugInformation: true,
  requireHttps: true
};
```

**File: `src/app/auth/auth.service.ts`** (new file)

```typescript
import { Injectable } from '@angular/core';
import { OAuthService } from 'angular-oauth2-oidc';
import { authConfig } from './auth.config';
import { Router } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class AuthService {
  constructor(
    private oauthService: OAuthService,
    private router: Router
  ) {
    this.configure();
  }

  private configure() {
    this.oauthService.configure(authConfig);
    this.oauthService.loadDiscoveryDocumentAndTryLogin();
  }

  login() {
    this.oauthService.initCodeFlow();
  }

  logout() {
    this.oauthService.logOut();
  }

  isAuthenticated(): boolean {
    return this.oauthService.hasValidAccessToken();
  }

  getUserProfile() {
    return this.oauthService.getIdentityClaims();
  }

  getAccessToken(): string {
    return this.oauthService.getAccessToken();
  }
}
```

**File: `src/app/login/login.component.ts`** (modified)

```typescript
import { Component, inject } from '@angular/core';
import { AuthService } from '../auth/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  private authService = inject(AuthService);

  loginWithSSO() {
    this.authService.login();
  }

  // For OAuth providers:
  loginWithGoogle() {
    // Redirect to Google OAuth
    window.location.href = 'https://accounts.google.com/o/oauth2/v2/auth?...'
  }

  loginWithMicrosoft() {
    this.authService.login(); // If using MSAL
  }
}
```

**File: `src/app/login/login.component.html`** (modified)

```html
<section class="login-shell">
  <div class="login-card">
    <header>
      <h1>Welcome to LMS</h1>
      <p>Sign in with your organization account</p>
    </header>

    <!-- SSO Buttons -->
    <button class="sso-button google" (click)="loginWithGoogle()">
      <img src="assets/google-icon.svg" alt="Google">
      Sign in with Google
    </button>

    <button class="sso-button microsoft" (click)="loginWithMicrosoft()">
      <img src="assets/microsoft-icon.svg" alt="Microsoft">
      Sign in with Microsoft
    </button>

    <button class="sso-button saml" (click)="loginWithSSO()">
      <img src="assets/enterprise-icon.svg" alt="Enterprise">
      Sign in with Enterprise SSO
    </button>
  </div>
</section>
```

#### D. Add Authentication Guard

**File: `src/app/auth/auth.guard.ts`** (new file)

```typescript
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';

export const authGuard = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    return true;
  }

  router.navigate(['/login']);
  return false;
};
```

**File: `src/app/app.routes.ts`** (new file for routing)

```typescript
import { Routes } from '@angular/router';
import { authGuard } from './auth/auth.guard';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./login/login.component').then(m => m.LoginComponent) },
  { 
    path: 'dashboard', 
    loadComponent: () => import('./dashboard/dashboard.component').then(m => m.DashboardComponent),
    canActivate: [authGuard]
  },
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' }
];
```

#### E. Update App Configuration

**File: `src/app/app.config.ts`** (new file)

```typescript
import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { OAuthModule } from 'angular-oauth2-oidc';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(),
    // Add SSO interceptors here
  ]
};
```

**File: `src/main.ts`** (update)

```typescript
import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app/app';
import { appConfig } from './app/app.config';

bootstrapApplication(App, appConfig)
  .catch((err) => console.error(err));
```

### 3. Environment Configuration

**File: `src/environments/environment.ts`** (new file)

```typescript
export const environment = {
  production: false,
  sso: {
    issuer: 'https://your-sso-provider.com',
    clientId: 'your-dev-client-id',
    redirectUri: 'http://localhost:8000/callback',
    scope: 'openid profile email'
  },
  apiUrl: 'http://localhost:3000/api'
};
```

**File: `src/environments/environment.prod.ts`** (new file)

```typescript
export const environment = {
  production: true,
  sso: {
    issuer: 'https://your-sso-provider.com',
    clientId: 'your-prod-client-id',
    redirectUri: 'https://your-app.com/callback',
    scope: 'openid profile email'
  },
  apiUrl: 'https://api.your-app.com'
};
```

### 4. SSO Provider Setup

#### For **Google OAuth 2.0:**

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized redirect URIs: `http://localhost:8000/callback`
6. Copy Client ID

#### For **Microsoft Azure AD:**

1. Go to [Azure Portal](https://portal.azure.com)
2. Navigate to Azure Active Directory
3. Register new application
4. Add redirect URI: `http://localhost:8000/callback`
5. Generate client secret
6. Copy Application (client) ID and Directory (tenant) ID

#### For **Auth0:**

1. Sign up at [auth0.com](https://auth0.com)
2. Create new application (Single Page Application)
3. Configure allowed callback URLs: `http://localhost:8000/callback`
4. Copy Domain and Client ID
5. Enable desired social/enterprise connections

#### For **Okta:**

1. Sign up at [okta.com](https://okta.com)
2. Create new OIDC application
3. Choose "Single Page App"
4. Set redirect URI: `http://localhost:8000/callback`
5. Copy Client ID and Okta domain

### 5. Security Considerations

✅ **Must Have:**
- Use PKCE (Proof Key for Code Exchange) for SPA security
- Store tokens in memory (not localStorage)
- Validate tokens on backend
- Use HTTPS in production
- Implement token refresh logic
- Add CSRF protection

❌ **Never Do:**
- Store client secrets in frontend code
- Trust frontend-only authentication
- Store sensitive data in localStorage
- Skip token validation on backend

### 6. Testing SSO Locally

1. **Use ngrok for HTTPS callback:**
   ```bash
   npx ngrok http 8000
   ```

2. **Update SSO provider redirect URI** to ngrok URL

3. **Test the flow:**
   - User clicks "Sign in with SSO"
   - Redirects to SSO provider login page
   - User authenticates
   - Redirects back to your app with authorization code
   - App exchanges code for tokens
   - User is authenticated

### 7. Estimated Effort

| Task | Time Estimate |
|------|---------------|
| SSO provider setup | 2-4 hours |
| Install and configure libraries | 1-2 hours |
| Implement auth service & guard | 2-4 hours |
| Update UI components | 1-2 hours |
| Backend token validation API | 4-8 hours |
| Testing & debugging | 4-8 hours |
| **Total** | **14-28 hours** |

### 8. Recommended Approach

**For Enterprise Apps:** Use SAML 2.0 or OpenID Connect with Okta/Azure AD  
**For Consumer Apps:** Use OAuth 2.0 with Auth0 or Firebase Auth  
**For Simple Projects:** Use Auth0 (fully managed, easiest integration)

### 9. Alternative: Managed Auth Solutions

**Skip the complexity** - use fully managed solutions:

- **[Auth0](https://auth0.com)** - Full auth platform, easy Angular integration
- **[Firebase Auth](https://firebase.google.com/products/auth)** - Google's managed auth
- **[AWS Amplify](https://aws.amazon.com/amplify/)** - AWS managed auth with Cognito
- **[Supabase Auth](https://supabase.com/auth)** - Open-source Firebase alternative

These provide:
- Pre-built UI components
- Token management
- Session handling
- Multiple providers (Google, Microsoft, GitHub, etc.)
- 1-2 hour integration time

---

**Need help implementing SSO?** The steps above provide a complete roadmap. Start with a managed solution like Auth0 for fastest implementation.

