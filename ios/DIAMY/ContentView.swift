import SwiftUI
import WebKit

struct ContentView: View {
    @State private var isLoading = true
    @State private var failed = false
    private let site = URL(string: "https://diamy-one.vercel.app")!

    var body: some View {
        ZStack {
            Color(red: 0.025, green: 0.045, blue: 0.07).ignoresSafeArea()
            WebView(url: site, isLoading: $isLoading, failed: $failed)
                .ignoresSafeArea(edges: .bottom)
            if isLoading {
                VStack(spacing: 14) {
                    Image(systemName: "diamond.fill")
                        .font(.system(size: 42, weight: .semibold))
                        .foregroundStyle(Color.cyan)
                    Text("DIAMY").font(.title2.bold()).foregroundStyle(.white)
                    ProgressView().tint(.cyan)
                }
                .padding(28)
                .background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 22))
            }
            if failed {
                VStack(spacing: 12) {
                    Image(systemName: "wifi.exclamationmark").font(.largeTitle).foregroundStyle(.cyan)
                    Text("Не удалось открыть DIAMY").font(.headline).foregroundStyle(.white)
                    Text("Проверь подключение к интернету и попробуй снова.")
                        .font(.subheadline).multilineTextAlignment(.center).foregroundStyle(.white.opacity(0.7))
                    Button("Повторить") { failed = false; isLoading = true; NotificationCenter.default.post(name: .diamyReload, object: nil) }
                        .buttonStyle(.borderedProminent).tint(.cyan)
                }
                .padding(26).background(Color(red: 0.04, green: 0.08, blue: 0.12), in: RoundedRectangle(cornerRadius: 20))
                .padding(24)
            }
        }
        .background(Color(red: 0.025, green: 0.045, blue: 0.07))
    }
}

private extension Notification.Name {
    static let diamyReload = Notification.Name("diamyReload")
}

struct WebView: UIViewRepresentable {
    let url: URL
    @Binding var isLoading: Bool
    @Binding var failed: Bool

    func makeCoordinator() -> Coordinator { Coordinator(self) }

    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        config.allowsInlineMediaPlayback = true
        let view = WKWebView(frame: .zero, configuration: config)
        view.isOpaque = false
        view.backgroundColor = UIColor(red: 0.025, green: 0.045, blue: 0.07, alpha: 1)
        view.scrollView.backgroundColor = view.backgroundColor
        view.scrollView.contentInsetAdjustmentBehavior = .never
        view.navigationDelegate = context.coordinator
        view.load(URLRequest(url: url, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 30))
        NotificationCenter.default.addObserver(context.coordinator, selector: #selector(Coordinator.reload), name: .diamyReload, object: nil)
        return view
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {}

    final class Coordinator: NSObject, WKNavigationDelegate {
        var parent: WebView
        init(_ parent: WebView) { self.parent = parent }
        @objc func reload() { parent.failed = false; parent.isLoading = true }
        func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
            parent.isLoading = false; parent.failed = false
        }
        func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
            parent.isLoading = false; parent.failed = true
        }
        func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
            parent.isLoading = false; parent.failed = true
        }
    }
}