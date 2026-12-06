# Publish the portfolio free on GitHub Pages

The site will be live at **https://ragavan11.github.io**. It takes about 10 minutes. Ragavan does these steps himself while signed in to his own GitHub account.

## 1. Create the repository

1. Go to <https://github.com/new>.
2. **Repository name:** type exactly `ragavan11.github.io`. It must match the username.
3. Choose **Public**.
4. Click **Create repository**.

## 2. Upload the files

1. On the new repo page, click **uploading an existing file**.
2. Open `D:\Ragavan\Projects\03_Portfolio_3D` in File Explorer.
3. Select **everything inside the folder**: `index.html`, `css`, `js`, `assets`, `.nojekyll` and the rest. Drag it all onto the GitHub page.
   - `.nojekyll` is hidden by default. Turn on **View → Show → Hidden items** in File Explorer to see it.
   - Upload the *contents*, not the `03_Portfolio_3D` folder itself, so `index.html` sits at the top level of the repo.
4. Click **Commit changes**.

## 3. Turn on GitHub Pages

1. In the repo, open **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Set **Branch** to `main` and the folder to `/ (root)`, then click **Save**.
4. Wait 1–2 minutes and open **https://ragavan11.github.io**.

## 4. After it's live

- [ ] Add the link to the **LinkedIn → Featured** section and to the LinkedIn "Website" field.
- [ ] Add it to the Internshala profile under **Portfolio / work samples**.
- [ ] Put it in the resume header next to GitHub.
- [ ] When Project 1 and Project 2 are pushed to their own GitHub repos, paste their URLs into `js/config.js` under `repos` and upload that file again. The "Code on GitHub" buttons then appear.
- [ ] Optional: publish the Olist and InsightFlow code as repos too and add their links the same way.

## Updating later

Edit the file on your PC, then in the repo click the file → the pencil icon (or **Add file → Upload files** to replace it) → **Commit changes**. The live site updates within a minute or two.
