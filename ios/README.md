# DIAMY for iPhone (Feather)

This is a lightweight SwiftUI + WKWebView iPhone shell for the hosted DIAMY web app at https://diamy-one.vercel.app. API keys stay on the Vercel server; no key is embedded in the iOS app.

## Build an IPA
1. Open the GitHub repository → Actions.
2. Run **Build DIAMY unsigned IPA** (or wait for the workflow after an iOS source change).
3. Open the successful workflow run and download artifact **DIAMY-unsigned-IPA**.
4. Import the IPA into Feather and sign it with your own compatible certificate/profile before installing.

The generated IPA is intentionally unsigned. It is not installable until Feather signs it. This project has not been built with Xcode in this environment; the GitHub macOS workflow performs the build.
