using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.IO;
using System.Net.WebSockets;
using System.Security.Cryptography;
using System.Threading;
using System.Threading.Tasks;
using Bnu;

namespace MidnightServer
{
    public sealed class PlayerConn
    {
        public readonly WebSocket Socket;
        public readonly Runner Runner;
        public readonly SemaphoreSlim SendLock = new SemaphoreSlim(1, 1);
        public DateTime LastInputUtc = DateTime.UtcNow;
        public volatile bool Closed, Ready;
        public int Sending;

        public PlayerConn(WebSocket socket, Runner runner)
        {
            Socket = socket;
            Runner = runner;
        }
    }

    public sealed class RoomSession
    {
        public readonly RoomSim Sim;
        public readonly object Gate = new object();
        public readonly List<PlayerConn> Clients = new List<PlayerConn>();
        public DateTime EmptySinceUtc = DateTime.UtcNow;
        public DateTime LastTickUtc = DateTime.UtcNow;

        public RoomSession(string code, int teamCount)
        {
            Sim = new RoomSim(code, teamCount);
        }
    }

    public sealed class RoomManager : IDisposable
    {
        public const byte MsgCreateRoom = 1, MsgJoinRoom = 2, MsgControls = 3;
        public const byte MsgRoomJoined = 16, MsgSnapshot = 17, MsgRoomError = 18;
        const string Alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

        readonly ConcurrentDictionary<string, RoomSession> rooms = new ConcurrentDictionary<string, RoomSession>(StringComparer.OrdinalIgnoreCase);
        readonly CancellationTokenSource cts = new CancellationTokenSource();
        readonly Task tickTask;

        public int ActiveRoomCount => rooms.Count;
        public int ActivePlayerCount
        {
            get
            {
                int total = 0;
                foreach (var kv in rooms) lock (kv.Value.Gate) total += kv.Value.Clients.Count;
                return total;
            }
        }

        public RoomManager()
        {
            tickTask = Task.Run(() => TickLoop(cts.Token));
        }

        public void Dispose()
        {
            try { cts.Cancel(); } catch { }
            try { tickTask.Wait(1000); } catch { }
            cts.Dispose();
        }

        string GenerateCode()
        {
            Span<byte> buf = stackalloc byte[6];
            for (int attempt = 0; attempt < 32; attempt++)
            {
                RandomNumberGenerator.Fill(buf);
                char[] chars = new char[6];
                for (int i = 0; i < 6; i++) chars[i] = Alphabet[buf[i] % Alphabet.Length];
                string code = new string(chars);
                if (!rooms.ContainsKey(code)) return code;
            }
            return Guid.NewGuid().ToString("N").Substring(0, 6).ToUpperInvariant();
        }

        static async Task SendBinaryAsync(WebSocket ws, byte[] payload, SemaphoreSlim gate, CancellationToken ct)
        {
            if (ws.State != WebSocketState.Open) return;
            await gate.WaitAsync(ct).ConfigureAwait(false);
            try
            {
                if (ws.State == WebSocketState.Open)
                    await ws.SendAsync(new ArraySegment<byte>(payload), WebSocketMessageType.Binary, true, ct).ConfigureAwait(false);
            }
            finally { gate.Release(); }
        }

        static byte[] BuildRoomJoined(string code, int teamCount)
        {
            using var ms = new MemoryStream();
            using var w = new BinaryWriter(ms);
            w.Write(MsgRoomJoined);
            w.Write(code);
            w.Write((byte)teamCount);
            return ms.ToArray();
        }

        static byte[] BuildRoomError(string msg)
        {
            using var ms = new MemoryStream();
            using var w = new BinaryWriter(ms);
            w.Write(MsgRoomError);
            w.Write(msg ?? "联机错误");
            return ms.ToArray();
        }

        static async Task<byte[]> ReadFrameAsync(WebSocket ws, byte[] buf, CancellationToken ct)
        {
            using var ms = new MemoryStream();
            while (true)
            {
                var res = await ws.ReceiveAsync(new ArraySegment<byte>(buf), ct).ConfigureAwait(false);
                if (res.MessageType == WebSocketMessageType.Close) return null;
                if (ms.Length + res.Count > 128) throw new InvalidDataException("Frame too large");
                ms.Write(buf, 0, res.Count);
                if (res.EndOfMessage) return res.MessageType == WebSocketMessageType.Binary ? ms.ToArray() : Array.Empty<byte>();
            }
        }

        public async Task HandleWebSocketAsync(WebSocket ws, CancellationToken ct)
        {
            byte[] buf = new byte[8192];
            RoomSession session = null;
            PlayerConn conn = null;
            try
            {
                using var handshakeCts = CancellationTokenSource.CreateLinkedTokenSource(ct);
                handshakeCts.CancelAfter(TimeSpan.FromSeconds(12));
                var first = await ReadFrameAsync(ws, buf, handshakeCts.Token).ConfigureAwait(false);
                if (first == null || first.Length < 5) return;

                using (var r = new BinaryReader(new MemoryStream(first, false)))
                {
                    byte kind = r.ReadByte();
                    int ver = r.ReadInt32();
                    if (ver != RoomSim.Version)
                    {
                        await ws.SendAsync(BuildRoomError("游戏版本不匹配，请刷新页面"), WebSocketMessageType.Binary, true, ct);
                        return;
                    }
                    if (kind == MsgCreateRoom)
                    {
                        int teams = r.ReadByte() == 3 ? 3 : 4;
                        lock (rooms)
                        {
                            if (rooms.Count < 32)
                            {
                                string code = GenerateCode();
                                session = new RoomSession(code, teams);
                                rooms[code] = session;
                            }
                        }
                        if (session == null)
                        {
                            await ws.SendAsync(BuildRoomError("房间已满"), WebSocketMessageType.Binary, true, ct);
                            return;
                        }
                    }
                    else if (kind == MsgJoinRoom)
                    {
                        string code = (r.ReadString() ?? "").Trim().ToUpperInvariant();
                        if (!rooms.TryGetValue(code, out session))
                        {
                            await ws.SendAsync(BuildRoomError("房间 " + code + " 不存在或已关闭"), WebSocketMessageType.Binary, true, ct);
                            return;
                        }
                    }
                    else
                    {
                        await ws.SendAsync(BuildRoomError("无效的建房或加入请求"), WebSocketMessageType.Binary, true, ct);
                        return;
                    }
                }

                string addErr;
                Runner runner;
                lock (session.Gate)
                {
                    runner = session.Sim.AddPlayer(out addErr);
                    if (runner != null)
                    {
                        conn = new PlayerConn(ws, runner);
                        session.Clients.Add(conn);
                    }
                }
                if (runner == null)
                {
                    await ws.SendAsync(BuildRoomError(addErr ?? "无法加入房间"), WebSocketMessageType.Binary, true, ct);
                    return;
                }

                await SendBinaryAsync(ws, BuildRoomJoined(session.Sim.Code, session.Sim.TeamCount), conn.SendLock, ct);

                // Send an initial snapshot immediately so the client transitions cleanly out of menu
                byte[] initialSnap;
                lock (session.Gate) initialSnap = BuildSnapshot(session.Sim, runner);
                await SendBinaryAsync(ws, initialSnap, conn.SendLock, ct);
                conn.Ready = true;

                while (!ct.IsCancellationRequested && ws.State == WebSocketState.Open)
                {
                    var frame = await ReadFrameAsync(ws, buf, ct).ConfigureAwait(false);
                    if (frame == null) break;
                    if (frame.Length == 0) continue;
                    using var r = new BinaryReader(new MemoryStream(frame, false));
                    byte kind = r.ReadByte();
                    if (kind == MsgControls)
                    {
                        lock (session.Gate)
                        {
                            session.Sim.ApplyControls(runner, r);
                            conn.LastInputUtc = DateTime.UtcNow;
                        }
                    }
                }
            }
            catch (OperationCanceledException) { }
            catch (WebSocketException) { }
            catch (IOException) { }
            finally
            {
                if (conn != null) conn.Closed = true;
                if (session != null && conn != null)
                {
                    lock (session.Gate)
                    {
                        session.Clients.Remove(conn);
                        session.Sim.RemovePlayer(conn.Runner);
                        if (session.Clients.Count == 0)
                            session.EmptySinceUtc = DateTime.UtcNow;
                    }
                }
                try
                {
                    if (ws.State == WebSocketState.Open || ws.State == WebSocketState.CloseReceived)
                        await ws.CloseAsync(WebSocketCloseStatus.NormalClosure, "bye", CancellationToken.None);
                }
                catch { }
            }
        }

        static byte[] BuildSnapshot(RoomSim sim, Runner self)
        {
            using var ms = new MemoryStream(4096);
            using var w = new BinaryWriter(ms);
            w.Write(MsgSnapshot);
            sim.WriteSnapshot(w, self);
            return ms.ToArray();
        }

        // Do not let slow clients queue obsolete snapshots or race the initial room ack.
        static async Task SendLatest(PlayerConn client, byte[] snap, CancellationToken ct)
        {
            try
            {
                using var timeout = CancellationTokenSource.CreateLinkedTokenSource(ct);
                timeout.CancelAfter(TimeSpan.FromSeconds(6));
                await SendBinaryAsync(client.Socket, snap, client.SendLock, timeout.Token);
            }
            catch { client.Closed = true; client.Socket.Abort(); }
            finally { Interlocked.Exchange(ref client.Sending, 0); }
        }

        async Task TickLoop(CancellationToken ct)
        {
            using var timer = new PeriodicTimer(TimeSpan.FromMilliseconds(50));
            while (await timer.WaitForNextTickAsync(ct).ConfigureAwait(false))
            {
                var now = DateTime.UtcNow;
                var toRemove = new List<string>();
                foreach (var kv in rooms)
                {
                    var session = kv.Value;
                    List<(PlayerConn client, byte[] snap)> sends = null;
                    lock (session.Gate)
                    {
                        if (session.Clients.Count == 0)
                        {
                            if ((now - session.EmptySinceUtc).TotalSeconds > 30 || session.Sim.SharedClock.Minute >= Round.Close)
                                toRemove.Add(kv.Key);
                            session.LastTickUtc = now;
                            continue;
                        }
                        float dt = (float)Math.Clamp((now - session.LastTickUtc).TotalSeconds, 0.01, 0.15);
                        session.LastTickUtc = now;
                        foreach (var c in session.Clients)
                            if ((now - c.LastInputUtc).TotalSeconds > 0.4) c.Runner.input = default;
                        session.Sim.Simulate(dt);
                        sends = new List<(PlayerConn, byte[])>(session.Clients.Count);
                        foreach (var c in session.Clients)
                            if (c.Ready && !c.Closed && c.Socket.State == WebSocketState.Open && Interlocked.CompareExchange(ref c.Sending, 1, 0) == 0)
                                sends.Add((c, BuildSnapshot(session.Sim, c.Runner)));
                    }
                    if (sends != null)
                    {
                        foreach (var (client, snap) in sends)
                        {
                            _ = SendLatest(client, snap, ct);
                        }
                    }
                }
                foreach (var key in toRemove) rooms.TryRemove(key, out _);
            }
        }
    }
}
