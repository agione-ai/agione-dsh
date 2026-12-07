# AGIOne Models and Usage

Connect AGIOne models to DeepSeek Harness, check the quota for the key used by the current model, and see token and cache usage for the current session.

## What the plugin does

- **Add models.** Use your Model API Key to list the models you can access, then add the ones you want to Harness. The plugin uses the first protocol published by AGIOne and skips models if that protocol is unavailable or unsupported.
- **Check key quota.** Open the **AGIOne** tab in a session and select **Refresh Key quota** to see the remaining quota and what limits it. You do not need to send a message or configure System API credentials.
- **View session usage.** See token and cache usage recorded by Harness for the current session. These local figures are not AGIOne billing data.

Advanced settings are collapsed by default. If you have System API credentials with the required permissions, you can check your personal Credits or authorize a one-time protocol lookup for a non-public model. The default site is `https://agione.pro`. Switching to another trusted AGIOne HTTPS site does not transfer keys from the original site.

[Install the plugin](./INSTALL.md) · [Package from source](./PACKAGING.md)

Download official installation packages from [AtomGit Releases](https://atomgit.com/agione-ai/agione-dsh/releases).
