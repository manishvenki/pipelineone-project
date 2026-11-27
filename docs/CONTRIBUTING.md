# Contributing to Pipeline One

Thank you for your interest in contributing to Pipeline One! We welcome pull requests, bug reports, and suggestions.

---

## Code of Conduct

Please maintain a respectful, professional, and collaborative environment.

---

## Development Workflow

1. **Fork the Repository:**
   Fork the repository to your GitHub account and clone it locally.

2. **Create a Feature Branch:**
   ```bash
   git checkout -b feat/your-feature-name
   ```

3. **Install Dependencies:**
   ```bash
   npm run install:all
   ```

4. **Verify Tests Pass Before Making Changes:**
   ```bash
   npm run test
   ```

5. **Follow Code Conventions:**
   - Use ES Modules (`import`/`export`).
   - Adhere to the **Arctic Professional** design system tokens (#F8FAFC, #FFFFFF, #2563EB, #0F172A).
   - Ensure server-side input validation via Zod schemas.
   - Mask sensitive tokens in logs using `secretRedactionService.js`.

6. **Run Test Suite & Client Build:**
   ```bash
   npm run test
   npm run build
   ```

7. **Submit a Pull Request:**
   Push your branch to GitHub and open a pull request against `main` with a clear explanation of changes.
