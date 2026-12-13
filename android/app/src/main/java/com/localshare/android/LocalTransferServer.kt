package com.localshare.android

import java.io.BufferedOutputStream
import java.io.IOException
import java.io.PrintWriter
import java.net.ServerSocket
import java.net.Socket
import java.util.concurrent.Executors
import java.util.concurrent.atomic.AtomicBoolean

class LocalTransferServer(private val port: Int = 8989) {
    private val running = AtomicBoolean(false)
    private val executor = Executors.newCachedThreadPool()
    private var serverSocket: ServerSocket? = null

    fun start(onLog: (String) -> Unit) {
        if (running.getAndSet(true)) return
        executor.execute {
            try {
                val ss = ServerSocket(port)
                serverSocket = ss
                onLog("LocalShare server listening on port $port")
                while (running.get()) {
                    val client: Socket = ss.accept()
                    executor.execute { handleClient(client, onLog) }
                }
            } catch (ex: IOException) {
                if (running.get()) {
                    onLog("Server error: ${ex.message}")
                }
            }
        }
    }

    private fun handleClient(socket: Socket, onLog: (String) -> Unit) {
        socket.use { sock ->
            val out = BufferedOutputStream(sock.getOutputStream())
            val writer = PrintWriter(out, true)
            val body = """{"app":"LocalShare","status":"ready","port":$port}"""
            writer.print("HTTP/1.1 200 OK\r\n")
            writer.print("Content-Type: application/json\r\n")
            writer.print("Access-Control-Allow-Origin: *\r\n")
            writer.print("Content-Length: ${body.toByteArray().size}\r\n")
            writer.print("Connection: close\r\n\r\n")
            writer.print(body)
            writer.flush()
            onLog("Responded to peer ${sock.inetAddress.hostAddress}")
        }
    }

    fun stop() {
        running.set(false)
        try {
            serverSocket?.close()
        } catch (_: IOException) {
        }
        serverSocket = null
    }
}
