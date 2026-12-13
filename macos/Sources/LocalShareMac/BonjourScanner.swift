import Foundation
import Network

final class BonjourScanner: ObservableObject {
    @Published var discoveredPeers: [String] = []
    private var browser: NWBrowser?

    func startDiscovery() {
        let parameters = NWParameters()
        parameters.includePeerToPeer = true
        let descriptor = NWBrowser.Descriptor.bonjour(type: "_localshare._tcp", domain: "local.")
        let nwBrowser = NWBrowser(for: descriptor, using: parameters)
        nwBrowser.browseResultsChangedHandler = { [weak self] results, _ in
            let names = results.compactMap { result -> String? in
                if case let .service(name, _, _, _) = result.endpoint {
                    return name
                }
                return nil
            }
            DispatchQueue.main.async {
                self?.discoveredPeers = Array(Set(names)).sorted()
            }
        }
        nwBrowser.start(queue: .main)
        self.browser = nwBrowser
    }

    func stopDiscovery() {
        browser?.cancel()
        browser = nil
    }
}
