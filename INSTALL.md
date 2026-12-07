# Install the AGIOne Plugin

Download a `.tgz` package compatible with your version of DeepSeek Harness from [AtomGit Releases](https://atomgit.com/agione-ai/agione-dsh/releases). Check the release notes or the `engines.dsh` field in `package.json` at the corresponding release tag. Do not download the source archive or extract the `.tgz`.

1. In Harness, open **Plugins → Add Plugin**. Select the `.tgz` or paste its full local path, then verify that the plugin is enabled.
2. Open **Plugins → AGIOne models and usage**. Enter your **Model API Key** and click **Save key and refresh models**. If your key is already saved, click **Refresh models**. Select the models you want, then click **Add to native model settings**.
3. In a session, select an AGIOne model, open the **AGIOne** tab, and click **Refresh Key quota**. This step does not require System API credentials.

To upgrade, add the new package without uninstalling the previous version first. If you still see the old interface, save your work, quit Harness completely, and reopen it.

To build your own installable package, see [Package the plugin](./PACKAGING.md).
