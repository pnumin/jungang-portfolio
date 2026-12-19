# GitHub Support 요청 초안

**Subject**  
Unable to enable GitHub Actions for a public repository, blocking GitHub Pages deployment

**Message**  
I own the public repository [ljs49295536-cmd/dashboard](https://github.com/ljs49295536-cmd/dashboard). When I select **Enable Actions on this repository**, GitHub displays “Unable to enable Actions for this repository.” The Actions page also says that workflows are not being run on this repository.

GitHub Pages was first configured to deploy from `main` at the repository root. The root contains `index.html` and `.nojekyll`, but no Pages deployment run appeared. I then switched the Pages source to GitHub Actions and added the official Static HTML workflow. The published URL still returns 404.

- Repository Actions page: https://github.com/ljs49295536-cmd/dashboard/actions
- GitHub Pages settings: https://github.com/ljs49295536-cmd/dashboard/settings/pages
- Official Static HTML workflow in the repository: https://github.com/ljs49295536-cmd/dashboard/blob/main/.github/workflows/static.yml
- Expected Pages URL: https://ljs49295536-cmd.github.io/dashboard/

The GitHub Support portal requested two-factor authentication and indicated that the account had been flagged. Could you confirm what is preventing GitHub Actions from being enabled for this repository and what steps are needed to restore access?
