using System;
using System.Collections.Generic;
using System.IO;
using System.Net.WebSockets;
using System.Threading;
using System.Threading.Tasks;
using Bnu;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.StaticFiles;
using Microsoft.Extensions.FileProviders;
using Microsoft.Extensions.Logging;

namespace MidnightServer
{
    public static class Program
    {
        public static async Task<int> Main(string[] args)
        {
            if (Array.Exists(args, a => a == "--self-test"))
                return await RunSelfTestAsync();

            int port = 8080;
            string host = "0.0.0.0";
            string basePath = "";
            string webRoot = Path.GetFullPath(Path.Combine(AppContext.BaseDirectory, "..", "..", "..", "..", "Build", "WebGL"));

            for (int i = 0; i < args.Length; i++)
            {
                if (args[i] == "--port" && i + 1 < args.Length) int.TryParse(args[++i], out port);
                else if (args[i] == "--host" && i + 1 < args.Length) host = args[++i];
                else if (args[i] == "--webroot" && i + 1 < args.Length) webRoot = Path.GetFullPath(args[++i]);
                else if (args[i] == "--base-path" && i + 1 < args.Length) basePath = "/" + args[++i].Trim('/');
            }

            var app = BuildApp($"http://{host}:{port}", webRoot, basePath, out var manager);
            Console.WriteLine($"BNU Midnight Server listening on http://{host}:{port}{basePath}/");
            Console.WriteLine($"  WebSocket endpoint: ws://{host}:{port}{basePath}/ws");
            Console.WriteLine($"  WebGL static root : {webRoot} ({(Directory.Exists(webRoot) ? "found" : "not built yet")})");
            await app.RunAsync();
            manager.Dispose();
            return 0;
        }

        static WebApplication BuildApp(string url, string webRoot, string basePath, out RoomManager manager)
        {
            var builder = WebApplication.CreateBuilder();
            builder.Logging.ClearProviders();
            builder.Logging.AddSimpleConsole(o => { o.SingleLine = true; o.TimestampFormat = "HH:mm:ss "; });
            builder.Logging.SetMinimumLevel(LogLevel.Warning);
            builder.WebHost.UseUrls(url);

            var app = builder.Build();
            var roomMgr = new RoomManager();
            manager = roomMgr;

            if (!string.IsNullOrEmpty(basePath) && basePath != "/")
                app.UsePathBase(basePath);

            app.UseWebSockets(new WebSocketOptions { KeepAliveInterval = TimeSpan.FromSeconds(15) });

            app.MapGet("/health", () => Results.Ok(new { status = "ok", rooms = roomMgr.ActiveRoomCount, players = roomMgr.ActivePlayerCount }));
            app.MapGet("/api/status", () => Results.Ok(new { game = "午夜之前", version = RoomSim.Version, rooms = roomMgr.ActiveRoomCount, players = roomMgr.ActivePlayerCount }));

            app.Map("/ws", async (HttpContext ctx) =>
            {
                if (!ctx.WebSockets.IsWebSocketRequest)
                {
                    ctx.Response.StatusCode = 400;
                    await ctx.Response.WriteAsync("WebSocket connection required");
                    return;
                }
                using var ws = await ctx.WebSockets.AcceptWebSocketAsync();
                await roomMgr.HandleWebSocketAsync(ws, ctx.RequestAborted);
            });

            if (Directory.Exists(webRoot))
            {
                var provider = new FileExtensionContentTypeProvider();
                provider.Mappings[".wasm"] = "application/wasm";
                provider.Mappings[".data"] = "application/octet-stream";
                provider.Mappings[".unityweb"] = "application/octet-stream";
                provider.Mappings[".symbols.json"] = "application/json";
                provider.Mappings[".bnuc"] = "application/octet-stream";
                provider.Mappings[".bnu"] = "application/octet-stream";
                provider.Mappings[".gz"] = "application/octet-stream";
                provider.Mappings[".br"] = "application/octet-stream";

                app.UseDefaultFiles(new DefaultFilesOptions
                {
                    FileProvider = new PhysicalFileProvider(webRoot),
                    DefaultFileNames = { "index.html" }
                });

                app.UseStaticFiles(new StaticFileOptions
                {
                    FileProvider = new PhysicalFileProvider(webRoot),
                    ContentTypeProvider = provider,
                    ServeUnknownFileTypes = true,
                    OnPrepareResponse = ctx =>
                    {
                        string name = ctx.File.Name;
                        if (name.EndsWith(".gz", StringComparison.OrdinalIgnoreCase))
                        {
                            ctx.Context.Response.Headers["Content-Encoding"] = "gzip";
                            SetInnerContentType(ctx.Context.Response, name.Substring(0, name.Length - 3));
                        }
                        else if (name.EndsWith(".br", StringComparison.OrdinalIgnoreCase))
                        {
                            ctx.Context.Response.Headers["Content-Encoding"] = "br";
                            SetInnerContentType(ctx.Context.Response, name.Substring(0, name.Length - 3));
                        }
                        if (name.Contains(".wasm") || name.EndsWith(".unityweb", StringComparison.OrdinalIgnoreCase))
                            ctx.Context.Response.Headers["Cache-Control"] = "public, max-age=604800";
                        else if (name.Equals("index.html", StringComparison.OrdinalIgnoreCase) || name.Equals("manifest.json", StringComparison.OrdinalIgnoreCase) || name.EndsWith(".bnuc", StringComparison.OrdinalIgnoreCase))
                            ctx.Context.Response.Headers["Cache-Control"] = "no-cache";
                    }
                });
            }

            return app;
        }

        static void SetInnerContentType(HttpResponse resp, string innerName)
        {
            if (innerName.EndsWith(".wasm", StringComparison.OrdinalIgnoreCase)) resp.ContentType = "application/wasm";
            else if (innerName.EndsWith(".js", StringComparison.OrdinalIgnoreCase)) resp.ContentType = "application/javascript";
            else if (innerName.EndsWith(".data", StringComparison.OrdinalIgnoreCase)) resp.ContentType = "application/octet-stream";
            else if (innerName.EndsWith(".json", StringComparison.OrdinalIgnoreCase)) resp.ContentType = "application/json";
        }

        static async Task<int> RunSelfTestAsync()
        {
            static void Ensure(bool cond, string msg) { if (!cond) throw new Exception("SELF-TEST FAILED: " + msg); }

            // 1. Direct RoomSim gameplay verification (parity with Unity gameplay tests)
            var sim = new RoomSim("TEST01", 4, 42);
            var p1 = sim.AddPlayer(out var err1); Ensure(p1 != null && err1 == null, "add p1");
            var p2 = sim.AddPlayer(out var err2); Ensure(p2 != null && err2 == null && p2.team == 1, "add p2");
            Ensure(sim.Map.Free(Campus.Doors[7]) && sim.Map.Free(Campus.Doors[8]), "doors free");
            Ensure(sim.Map.Route(Campus.Spawn, Campus.Doors[0]).Count > 0, "route");
            var campus=sim.Map;
            foreach(var door in Campus.Doors) Ensure(campus.Free(door),"blocked landmark "+door);
            foreach(var bike in campus.bikes)Ensure(campus.Free(bike.pos),"blocked cycle "+bike.pos);
            foreach(int count in new[]{3,4})for(int id=0;id<(count==3?18:12);id++){
                var test=new Runner(id,18,count);
                Ensure(campus.Free(test.pos),"spawn");
                Ensure(campus.Route(test.pos,Campus.Doors[5]).Count>0,"exit path");
            }
            // Same line across a dorm verge, then through its adjacent opening.
            var hedge=Campus.P(-534,86.47f);
            var a=hedge-Campus.P(0,2);
            var b=hedge+Campus.P(0,2);
            var gap=Campus.P(3,0);
            var high=UnityEngine.Vector3.up*2;
            Ensure(!campus.Free(hedge)&&!campus.FreeAI(hedge),"hedge occupancy");
            Ensure(campus.Free(a)&&campus.Free(b)&&campus.Slide(a,b-a).z==a.z,"swept hedge collision");
            Ensure(!campus.Clear(a,b)&&!campus.ClearAI(a,b),"hedge occlusion");
            Ensure(campus.Clear(a+gap,b+gap)&&campus.Slide(a+gap,b-a).z==b.z,"open flank");
            Ensure(!campus.ProjectileClear(a,b)&&campus.ProjectileClear(a+high,b+high),"finite cover height");
            foreach (var box in HedgeCover.Shared.boxes)
                Ensure(!campus.Free(box.center)&&campus.Free(campus.WalkerStart(box.center)),"cover index and spawn");
            int trunkTotal=CampusTrunks.Data.Length/3;
            Ensure(trunkTotal>=3400,"all campus trees have trunk colliders "+trunkTotal);
            for (int ti=0;ti<CampusTrunks.Data.Length;ti+=3)
            {
                var tp=Campus.P(CampusTrunks.Data[ti],CampusTrunks.Data[ti+1]);
                Ensure(!campus.Free(tp),"trunk solid "+ti);
            }
            foreach (var sp in Campus.Starts)
                Ensure(campus.Free(sp)&&campus.Route(sp,Campus.Doors[5]).Count>1,"route through trunks "+sp);
            foreach (int kind in new[]{-1,1,3})
            {
                var weapon=kind<0?Item.Chalk:Item.Critter;
                var duel=new RoomSim("COVER1",4,42);
                var shooter=duel.AddPlayer(out _);
                var target=duel.AddPlayer(out _);
                shooter.pos=a; target.pos=b;
                shooter.grace=target.grace=0;
                shooter.weapon=weapon; shooter.ammo=4;
                shooter.critterKind=kind; shooter.critterMag=6;
                shooter.input=new Command { buttons=Command.Hit|Command.Look, yaw=0,pitch=0 };
                duel.Simulate(.25f);
                Ensure(shooter.serial>0 && target.health==100,"blocked "+weapon);
                shooter.pos+=gap; target.pos+=gap; shooter.cooldown=0;
                duel.Simulate(.25f);
                Ensure(target.health<100,"exposed "+weapon);
            }
            Console.WriteLine("BNU HEDGE PVP PASS "+HedgeCover.Shared.boxes.Count);
            var clock=new Round(42);
            for(int i=0;i<6;i++){
                Ensure(clock.Slot==i,"lesson start");
                clock.Tick(101);Ensure(clock.Slot==-1,"break");
                clock.Tick((float)((i+1)*Round.NightAt/6-clock.Seconds+.01));
            }
            Ensure(clock.IsNight&&clock.Escape(),"gate");
            var seat=campus.bikes[1]; p1.pos=p2.pos=seat.pos;
            p1.input.buttons=p2.input.buttons=Command.Ride;
            p1.Move(.05f,campus);p2.Move(.05f,campus);
            Ensure(p1.ride==1&&p2.ride!=1&&seat.rider==p1.id,"exclusive seat");
            p2.Park(campus);p1.input=new Command {z=1};p1.yaw=0;
            for(int j=0;j<10;j++)p1.Move(.05f,campus);
            Ensure(p1.velocity>0&&UnityEngine.Vector3.Distance(seat.pos,p1.pos)<.01f,"cycle movement");
            p1.Park(campus);Ensure(seat.rider==-1,"park");
            p1.input=p2.input=default;
            var drop=sim.AddPlayer(out _);drop.pos=campus.bikes[4].pos;drop.input.buttons=Command.Ride;
            drop.Move(.05f,campus);sim.RemovePlayer(drop);
            Ensure(campus.bikes[4].rider==-1,"disconnect");
            Console.WriteLine("BNU NIGHT + LANDMARK + CYCLE PASS");
            p1.round.Enroll(0);
            sim.Simulate(10.05f);
            Ensure(p1.ammo == 24 && p1.round.Attendance[0, 0] == 1, "enroll + award 24 chalk");
            p1.pos = Campus.P(0, 40); p2.pos = Campus.P(0, 45); p1.grace = 0; p2.grace = 0;
            p1.yaw = 0; p1.pitch = 0;
            for (int i = 0; i < 11; i++)
            {
                p1.input = new Command { buttons = Command.Hit | Command.Look, yaw = 0, pitch = 0 };
                sim.Simulate(0.51f);
            }
            Ensure(p2.health == 0 && p2.round.State == Mode.Dead && p2.rescuable, "pvp kill + rescuable");
            Console.WriteLine("BNU SERVER SIM PASS");

            // 2. Live Kestrel WebSocket room creation, code join, snapshot protocol, 18-player cap, error handling
            int port = 18741;
            var app = BuildApp($"http://127.0.0.1:{port}", Path.Combine(Path.GetTempPath(), "bnu-nonexistent"), "", out var mgr);
            await app.StartAsync();
            try
            {
                var wsUri = new Uri($"ws://127.0.0.1:{port}/ws");

                async Task<(ClientWebSocket ws, byte[] first)> ConnectAndSend(byte[] payload)
                {
                    var ws = new ClientWebSocket();
                    await ws.ConnectAsync(wsUri, CancellationToken.None);
                    await ws.SendAsync(payload, WebSocketMessageType.Binary, true, CancellationToken.None);
                    var frame = await RecvAsync(ws);
                    return (ws, frame);
                }

                static async Task<byte[]> RecvAsync(ClientWebSocket ws)
                {
                    var buf = new byte[65536];
                    using var ms = new MemoryStream();
                    while (true)
                    {
                        var r = await ws.ReceiveAsync(buf, CancellationToken.None);
                        if (r.MessageType == WebSocketMessageType.Close) return null;
                        ms.Write(buf, 0, r.Count);
                        if (r.EndOfMessage) return ms.ToArray();
                    }
                }

                static byte[] PackCreate(int teams)
                {
                    using var ms = new MemoryStream(); using var w = new BinaryWriter(ms);
                    w.Write(RoomManager.MsgCreateRoom); w.Write(RoomSim.Version); w.Write((byte)teams);
                    return ms.ToArray();
                }
                static byte[] PackJoin(string code)
                {
                    using var ms = new MemoryStream(); using var w = new BinaryWriter(ms);
                    w.Write(RoomManager.MsgJoinRoom); w.Write(RoomSim.Version); w.Write(code);
                    return ms.ToArray();
                }
                static byte[] PackControls(int buttons, float x, float z, float yaw, float pitch)
                {
                    using var ms = new MemoryStream(); using var w = new BinaryWriter(ms);
                    w.Write(RoomManager.MsgControls); w.Write(RoomSim.Version);
                    w.Write(buttons); w.Write(x); w.Write(z); w.Write(yaw); w.Write(pitch);
                    return ms.ToArray();
                }

                // Bad room code check
                var (badWs, badResp) = await ConnectAndSend(PackJoin("ZZZZZZ"));
                using (var br = new BinaryReader(new MemoryStream(badResp)))
                {
                    Ensure(br.ReadByte() == RoomManager.MsgRoomError, "bad room returns error");
                    string errText = br.ReadString();
                    Ensure(errText.Contains("ZZZZZZ"), "bad room error text");
                }
                badWs.Dispose();

                // Create 6v6v6 room (18 slots)
                var (c1, joined1) = await ConnectAndSend(PackCreate(3));
                string roomCode;
                using (var br = new BinaryReader(new MemoryStream(joined1)))
                {
                    Ensure(br.ReadByte() == RoomManager.MsgRoomJoined, "c1 joined");
                    roomCode = br.ReadString();
                    Ensure(roomCode.Length == 6, "6-char room code: " + roomCode);
                    Ensure(br.ReadByte() == 3, "teamCount 3");
                }

                // Read initial snapshot for c1 and verify Version 2178 binary format
                var snap1 = await RecvAsync(c1);
                using (var br = new BinaryReader(new MemoryStream(snap1)))
                {
                    Ensure(br.ReadByte() == RoomManager.MsgSnapshot, "snap1 header");
                    Ensure(br.ReadInt32() == RoomSim.Version, "snap1 version");
                    br.ReadInt32(); // seed
                    Ensure(br.ReadInt32() == 3, "snap1 teams");
                    Ensure(br.ReadInt32() == 0, "snap1 self id 0");
                }

                // Join 17 more players (total 18)
                var clients = new List<ClientWebSocket> { c1 };
                for (int i = 1; i < 18; i++)
                {
                    var (ci, ji) = await ConnectAndSend(PackJoin(roomCode));
                    using var br = new BinaryReader(new MemoryStream(ji));
                    Ensure(br.ReadByte() == RoomManager.MsgRoomJoined, "client " + i + " joined");
                    Ensure(br.ReadString() == roomCode, "client " + i + " code match");
                    await RecvAsync(ci); // initial snapshot
                    clients.Add(ci);
                }
                Ensure(mgr.ActiveRoomCount == 1 && mgr.ActivePlayerCount == 18, "18 players active");

                // 19th player must be rejected as room full
                var (c19, r19) = await ConnectAndSend(PackJoin(roomCode));
                using (var br = new BinaryReader(new MemoryStream(r19)))
                {
                    Ensure(br.ReadByte() == RoomManager.MsgRoomError, "19th rejected");
                    Ensure(br.ReadString().Contains("满"), "19th full msg");
                }
                c19.Dispose();

                // Send movement control from c1 and verify snapshot updates player position
                await c1.SendAsync(PackControls(Command.Look | Command.Run, 0f, 1f, 0f, 0f), WebSocketMessageType.Binary, true, CancellationToken.None);
                await Task.Delay(180);
                byte[] latest = null;
                for (int k = 0; k < 4; k++) latest = await RecvAsync(c1);
                using (var br = new BinaryReader(new MemoryStream(latest)))
                {
                    Ensure(br.ReadByte() == RoomManager.MsgSnapshot, "latest snap");
                    br.ReadInt32(); br.ReadInt32(); br.ReadInt32(); br.ReadInt32();
                    br.ReadDouble(); br.ReadSingle(); br.ReadInt32(); br.ReadDouble();
                    int pCount = br.ReadInt32();
                    Ensure(pCount == 18, "18 players in snapshot: " + pCount);
                    br.ReadInt32(); // id 0
                    float px = br.ReadSingle(); float pz = br.ReadSingle();
                    Ensure(pz > Campus.Spawn.z + 0.1f, $"c1 moved north: {pz} > {Campus.Spawn.z}");
                }

                foreach (var c in clients)
                {
                    try { await c.CloseAsync(WebSocketCloseStatus.NormalClosure, "done", CancellationToken.None); } catch { }
                    c.Dispose();
                }
                await Task.Delay(150);
                Ensure(mgr.ActivePlayerCount == 0, "all disconnected cleanly");

                Console.WriteLine($"BNU ONLINE WS SELF-TEST PASS (room={roomCode}, 18/18 full cap + rejection + live movement)");
                return 0;
            }
            finally
            {
                await app.StopAsync();
                mgr.Dispose();
            }
        }
    }
}
