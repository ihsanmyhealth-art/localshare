import SwiftUI
import UniformTypeIdentifiers

@main
struct LocalShareMacApp: App {
    @StateObject private var scanner = BonjourScanner()
    @StateObject private var engine = NativeTransferEngine()

    var body: some Scene {
        WindowGroup {
            ContentView(scanner: scanner, engine: engine)
                .frame(minWidth: 680, minHeight: 480)
                .onAppear { scanner.startDiscovery() }
                .onDisappear { scanner.stopDiscovery() }
        }
    }
}

struct ContentView: View {
    @ObservedObject var scanner: BonjourScanner
    @ObservedObject var engine: NativeTransferEngine
    @State private var showingFileImporter = false

    var body: some View {
        ZStack {
            LinearGradient(
                colors: [Color(red: 0.90, green: 0.95, blue: 1.0), Color(red: 0.89, green: 0.97, blue: 0.96)],
                startPoint: .topLeading,
                endPoint: .bottomTrailing
            )
            .ignoresSafeArea()

            VStack(spacing: 18) {
                HStack {
                    VStack(alignment: .leading, spacing: 3) {
                        Text("LocalShare macOS")
                            .font(.title2.bold())
                        Text("Wi-Fi: \(CoreWLANConnector.currentSSID() ?? "Ready") · PIN \(engine.sessionPIN)")
                            .font(.subheadline)
                            .foregroundStyle(.secondary)
                    }
                    Spacer()
                    Button("New PIN") { engine.rotatePIN() }
                        .buttonStyle(.bordered)
                    Button("Send Files") { showingFileImporter = true }
                        .buttonStyle(.borderedProminent)
                }
                .padding()
                .background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 20, style: .continuous))

                HStack(alignment: .top, spacing: 16) {
                    VStack(alignment: .leading, spacing: 10) {
                        Text("Nearby Peers")
                            .font(.headline)
                        if scanner.discoveredPeers.isEmpty {
                            Text("Scanning local network via Bonjour…")
                                .font(.callout)
                                .foregroundStyle(.secondary)
                        } else {
                            ForEach(scanner.discoveredPeers, id: \.self) { peer in
                                Label(peer, systemImage: "laptopcomputer.and.iphone")
                            }
                        }
                    }
                    .frame(maxWidth: 220, maxHeight: .infinity, alignment: .topLeading)
                    .padding()
                    .background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 20, style: .continuous))

                    VStack(alignment: .leading, spacing: 10) {
                        Text("Transfer Queue")
                            .font(.headline)
                        ScrollView {
                            ForEach(engine.jobs) { job in
                                VStack(alignment: .leading, spacing: 6) {
                                    HStack {
                                        Text(job.fileURL.lastPathComponent).bold()
                                        Spacer()
                                        Text(job.status).font(.caption).foregroundStyle(.secondary)
                                    }
                                    ProgressView(value: job.progress)
                                }
                                .padding(10)
                                .background(Color.white.opacity(0.65), in: RoundedRectangle(cornerRadius: 12))
                            }
                        }
                    }
                    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
                    .padding()
                    .background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 20, style: .continuous))
                }
            }
            .padding(20)
        }
        .fileImporter(isPresented: $showingFileImporter, allowedContentTypes: [.item], allowsMultipleSelection: true) { result in
            if case let .success(urls) = result {
                engine.enqueue(urls: urls)
            }
        }
    }
}
