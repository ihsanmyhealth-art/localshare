import Foundation
import CoreWLAN

struct CoreWLANConnector {
    static func currentSSID() -> String? {
        let client = CWWiFiClient.shared()
        return client.interface()?.ssid()
    }

    static func isWiFiPoweredOn() -> Bool {
        let client = CWWiFiClient.shared()
        return client.interface()?.powerOn() ?? false
    }
}
