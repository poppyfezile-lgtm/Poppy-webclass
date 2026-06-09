# Connecting to GitHub

I have initialized a local Git repository and created an initial commit with a `.gitignore` and `README.md` file. 

Follow these steps to connect this folder to your GitHub account:

### Step 1: Create a repository on GitHub
1. Go to [github.com](https://github.com) and log in.
2. Click the **"+"** icon in the top-right corner and select **"New repository"**.
3. Name your repository (for example: `Poppy-website`).
4. **Important:** Leave "Add a README file", "Add .gitignore", and "Choose a license" **unchecked** (since we already created them locally).
5. Click **"Create repository"**.

### Step 2: Link this local repository to GitHub
Copy and paste the following commands into your terminal/command prompt inside this project folder:

```bash
# Add the remote GitHub repository (replace with your actual GitHub username and repo name)
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/YOUR_REPO_NAME.git

# Push your code to GitHub
git push -u origin main
```

*(Note: When you run `git push`, you may be prompted to log in to GitHub or authorize Git via your browser.)*
