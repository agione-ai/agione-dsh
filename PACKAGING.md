# Package the AGIOne Plugin from Source

If you only want to install the plugin, download the package attached to an AtomGit release. See the [installation guide](./INSTALL.md). To package it yourself, you need Git, Node.js, and npm. The examples below use PowerShell.

## Package a Released Version

Find the tag for the version you want on [AtomGit Releases](https://atomgit.com/agione-ai/agione-dsh/releases). Use the AtomGit repository for release tags: the GitHub repository mirrors source code only. Tagged releases include a prebuilt client, so you do not need to install dependencies if you have not changed the source.

```powershell
git clone https://atomgit.com/agione-ai/agione-dsh.git
Set-Location agione-dsh
$tag = Read-Host 'Enter the release tag'
git switch --detach "refs/tags/$tag"
```

After Git switches to the requested tag, run these commands from the repository root:

```powershell
npm pack --dry-run --ignore-scripts
npm pack --ignore-scripts
```

The first command previews the package contents. The second creates the installable `.tgz`. Add that package to Harness instead of adding the cloned directory.

## Package After Changing the Source

Make changes on your own branch. Do not edit the generated `client.js` directly. If you plan to distribute the package or use it to upgrade an existing installation, bump the package version and update the lockfile to match without changing the package name. Rebuilding requires access to the npm registry.

```powershell
npm ci --ignore-scripts
npm run build:client
node --check client.js
```

Once the build succeeds, preview and create the package as above, then verify installation in a separate Harness profile. Include the rebuilt `client.js` when committing a source change. Attach the `.tgz` to a release; do not commit it to Git. Keep credentials, `.env` files, and Harness profiles out of both the repository and the package.
