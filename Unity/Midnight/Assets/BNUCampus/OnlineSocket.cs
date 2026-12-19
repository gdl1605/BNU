using System;
using UnityEngine;
#if UNITY_WEBGL && !UNITY_EDITOR
using System.Runtime.InteropServices;
#else
using System.Collections.Concurrent;
using System.IO;
using System.Net.WebSockets;
using System.Threading;
using System.Threading.Tasks;
#endif

namespace Bnu
{
    public enum SocketState { Closed = 0, Connecting = 1, Open = 2, Error = 3 }

    public sealed class OnlineSocket : IDisposable
    {
#if UNITY_WEBGL && !UNITY_EDITOR
        [DllImport("__Internal")] static extern string BnuWeb_GetOriginBase();
        [DllImport("__Internal")] static extern string BnuWeb_GetQueryParam(string name);
        [DllImport("__Internal")] static extern int BnuWeb_CopyText(string text);
        [DllImport("__Internal")] static extern void BnuWeb_SetRoomQuery(string code);
        [DllImport("__Internal")] static extern string BnuWeb_GetExternalManifest();
        [DllImport("__Internal")] static extern int BnuWeb_IsOnlineEnabled();
        [DllImport("__Internal")] static extern void BnuWs_Connect(string url);
        [DllImport("__Internal")] static extern int BnuWs_State();
        [DllImport("__Internal")] static extern string BnuWs_LastError();
        [DllImport("__Internal")] static extern int BnuWs_Send(byte[] data, int len);
        [DllImport("__Internal")] static extern int BnuWs_PeekLength();
        [DllImport("__Internal")] static extern int BnuWs_Dequeue(byte[] dst, int maxLen);
        [DllImport("__Internal")] static extern void BnuWs_Close();

        public SocketState State => (SocketState)BnuWs_State();
        public string LastError => BnuWs_LastError() ?? "";
        public void Connect(string url) => BnuWs_Connect(url);
        public bool Send(byte[] data, int len) => BnuWs_Send(data, len) != 0;
        public bool TryDequeue(out byte[] frame)
        {
            int len = BnuWs_PeekLength();
            if (len <= 0) { frame = null; return false; }
            frame = new byte[len];
            int got = BnuWs_Dequeue(frame, len);
            if (got <= 0) { frame = null; return false; }
            return true;
        }
        public void Close() => BnuWs_Close();
        public void Dispose() => Close();

        public static string GetOriginBase() => BnuWeb_GetOriginBase() ?? "";
        public static string GetInitialRoomCode() => (BnuWeb_GetQueryParam("room") ?? "").Trim().ToUpperInvariant();
        public static string GetDefaultServerUrl()
        {
            string overrideUrl = (BnuWeb_GetQueryParam("server") ?? "").Trim();
            if (!string.IsNullOrEmpty(overrideUrl)) return overrideUrl;
            string originBase = GetOriginBase();
            if (originBase.StartsWith("https://", StringComparison.OrdinalIgnoreCase))
                return "wss://" + originBase.Substring(8) + "ws";
            if (originBase.StartsWith("http://", StringComparison.OrdinalIgnoreCase))
                return "ws://" + originBase.Substring(7) + "ws";
            return "ws://127.0.0.1:8080/ws";
        }
        public static string BuildShareUrl(string roomCode, string serverUrl)
        {
            string originBase = GetOriginBase();
            if (string.IsNullOrEmpty(originBase)) return roomCode;
            string url = originBase + "?room=" + Uri.EscapeDataString(roomCode);
            string overrideSrv = (BnuWeb_GetQueryParam("server") ?? "").Trim();
            if (!string.IsNullOrEmpty(overrideSrv))
                url += "&server=" + Uri.EscapeDataString(overrideSrv);
            return url;
        }
        public static void CopyText(string text) => BnuWeb_CopyText(text ?? "");
        public static void SyncBrowserRoomUrl(string roomCode) => BnuWeb_SetRoomQuery(roomCode ?? "");
        public static string GetExternalManifestJson() => BnuWeb_GetExternalManifest() ?? "";
        public static bool IsOnlineEnabled() => BnuWeb_IsOnlineEnabled() != 0;
#else
        ClientWebSocket ws;
        CancellationTokenSource cts;
        readonly ConcurrentQueue<byte[]> inbox = new ConcurrentQueue<byte[]>();
        readonly ConcurrentQueue<byte[]> outbox = new ConcurrentQueue<byte[]>();
        readonly SemaphoreSlim sendSignal = new SemaphoreSlim(0);
        volatile int state;
        volatile string lastError = "";

        public SocketState State => (SocketState)state;
        public string LastError => lastError ?? "";

        public void Connect(string url)
        {
            Close();
            if (!Uri.TryCreate(url, UriKind.Absolute, out var uri) ||
                (uri.Scheme != "ws" && uri.Scheme != "wss"))
            {
                lastError = "服务器地址需以 ws:// 或 wss:// 开头";
                state = (int)SocketState.Error;
                return;
            }
            state = (int)SocketState.Connecting;
            lastError = "";
            var localCts = new CancellationTokenSource();
            cts = localCts;
            var localWs = new ClientWebSocket();
            ws = localWs;
            Task.Run(() => RunLoop(localWs, uri, localCts.Token));
        }

        async Task RunLoop(ClientWebSocket socket, Uri uri, CancellationToken token)
        {
            try
            {
                await socket.ConnectAsync(uri, token).ConfigureAwait(false);
                if (token.IsCancellationRequested) return;
                state = (int)SocketState.Open;
                var sendTask = SendLoop(socket, token);
                var recvBuf = new byte[65536];
                using (var ms = new MemoryStream())
                {
                    while (!token.IsCancellationRequested && socket.State == WebSocketState.Open)
                    {
                        ms.SetLength(0);
                        WebSocketReceiveResult res;
                        do
                        {
                            res = await socket.ReceiveAsync(new ArraySegment<byte>(recvBuf), token).ConfigureAwait(false);
                            if (res.MessageType == WebSocketMessageType.Close)
                            {
                                state = (int)SocketState.Closed;
                                lastError = res.CloseStatusDescription ?? "连接已关闭";
                                return;
                            }
                            if (ms.Length + res.Count > 131072) throw new InvalidDataException("消息过长");
                            ms.Write(recvBuf, 0, res.Count);
                        }
                        while (!res.EndOfMessage);
                        if (res.MessageType == WebSocketMessageType.Binary && ms.Length > 0 && inbox.Count < 128)
                            inbox.Enqueue(ms.ToArray());
                    }
                }
                await sendTask.ConfigureAwait(false);
            }
            catch (OperationCanceledException) { }
            catch (Exception e)
            {
                if (!token.IsCancellationRequested)
                {
                    lastError = e.Message;
                    state = (int)SocketState.Error;
                }
            }
            finally
            {
                if (!token.IsCancellationRequested && state == (int)SocketState.Open)
                    state = (int)SocketState.Closed;
            }
        }

        async Task SendLoop(ClientWebSocket socket, CancellationToken token)
        {
            while (!token.IsCancellationRequested && socket.State == WebSocketState.Open)
            {
                await sendSignal.WaitAsync(token).ConfigureAwait(false);
                while (outbox.TryDequeue(out var msg))
                {
                    if (socket.State != WebSocketState.Open) return;
                    await socket.SendAsync(new ArraySegment<byte>(msg), WebSocketMessageType.Binary, true, token).ConfigureAwait(false);
                }
            }
        }

        public bool Send(byte[] data, int len)
        {
            if (State != SocketState.Open || data == null || len <= 0) return false;
            var copy = new byte[len];
            Buffer.BlockCopy(data, 0, copy, 0, len);
            if (outbox.Count > 64) return false;
            outbox.Enqueue(copy);
            sendSignal.Release();
            return true;
        }

        public bool TryDequeue(out byte[] frame) => inbox.TryDequeue(out frame);

        public void Close()
        {
            try { cts?.Cancel(); } catch { }
            try { ws?.Dispose(); } catch { }
            cts = null; ws = null;
            while (inbox.TryDequeue(out _)) { }
            while (outbox.TryDequeue(out _)) { }
            state = (int)SocketState.Closed;
        }

        public void Dispose() => Close();

        public static string GetOriginBase() => "";
        public static string GetInitialRoomCode() => "";
        public static string GetDefaultServerUrl() => "ws://127.0.0.1:8080/ws";
        public static string BuildShareUrl(string roomCode, string serverUrl)
        {
            if (!string.IsNullOrEmpty(serverUrl) && Uri.TryCreate(serverUrl, UriKind.Absolute, out var uri))
            {
                string scheme = uri.Scheme == "wss" ? "https" : "http";
                string path = uri.AbsolutePath;
                if (path.EndsWith("/ws", StringComparison.OrdinalIgnoreCase))
                    path = path.Substring(0, path.Length - 2);
                if (!path.EndsWith("/")) path += "/";
                string port = uri.IsDefaultPort ? "" : ":" + uri.Port;
                return $"{scheme}://{uri.Host}{port}{path}?room={Uri.EscapeDataString(roomCode)}";
            }
            return roomCode;
        }
        public static void CopyText(string text) { GUIUtility.systemCopyBuffer = text ?? ""; }
        public static void SyncBrowserRoomUrl(string roomCode) { }
        public static string GetExternalManifestJson() => "";
        public static bool IsOnlineEnabled() => true;
#endif
    }
}
