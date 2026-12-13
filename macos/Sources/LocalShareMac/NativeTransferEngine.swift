import Foundation

struct TransferJob: Identifiable {
    let id = UUID()
    let fileURL: URL
    let sizeBytes: Int64
    var progress: Double
    var status: String
}

final class NativeTransferEngine: ObservableObject {
    @Published var jobs: [TransferJob] = []
    @Published var sessionPIN: String = String(Int.random(in: 1000...9999))

    func rotatePIN() {
        sessionPIN = String(Int.random(in: 1000...9999))
    }

    func enqueue(urls: [URL]) {
        for url in urls {
            let attrs = (try? FileManager.default.attributesOfItem(atPath: url.path)) ?? [:]
            let size = (attrs[.size] as? NSNumber)?.int64Value ?? 0
            let job = TransferJob(fileURL: url, sizeBytes: size, progress: 0.0, status: "Ready")
            jobs.insert(job, at: 0)
            let jobId = job.id
            DispatchQueue.global(qos: .userInitiated).async {
                for step in 1...10 {
                    usleep(90_000)
                    let pct = Double(step) / 10.0
                    DispatchQueue.main.async {
                        if let idx = self.jobs.firstIndex(where: { $0.id == jobId }) {
                            self.jobs[idx].progress = pct
                            self.jobs[idx].status = step == 10 ? "Completed" : "Sending…"
                        }
                    }
                }
            }
        }
    }
}
