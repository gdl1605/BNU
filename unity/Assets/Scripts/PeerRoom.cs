using System;
using System.Collections.Generic;
using UnityEngine;

namespace Jingshi
{
    [Serializable] sealed class RoomState
    {
        public PeerPose host=new PeerPose(),guest=new PeerPose();
        public PeerLoot cargo=new PeerLoot();
        public CoopState fieldState;
        public Item[] hostItems;
        public List<string> cues=new List<string>();
        public Vector3 trace;
        public bool shot;
    }

    public sealed partial class RaidGame
    {
#if UNITY_WEBGL && !UNITY_EDITOR
        [System.Runtime.InteropServices.DllImport("__Internal")] static extern void JingshiRoom(string command);
        [System.Runtime.InteropServices.DllImport("__Internal")] static extern int JingshiSend(string packet);
        [System.Runtime.InteropServices.DllImport("__Internal")] static extern string JingshiNext();
#else
        static void JingshiRoom(string command){}
        static int JingshiSend(string packet)=>0;
        static string JingshiNext()=>null;
#endif
        bool teamRoom,peerRoomUI,peerConnected,peerHost,peerRequested,peerOffered,peerPlaying,peerLoading;
        int peerWins,peerLosses;
        FieldData soloField;
        PeerCommand guestCommand;
        RoomState outgoing;
        float poseWait,commandWait;
        Vector3 guestPosition;
        Command lastControls;
        bool receivedGuest;

        void OpenRoom()
        {
            showingMore=false;
            JingshiRoom("open");
        }
        void ShowRoom(bool visible)
        {
            peerRoomUI=visible;
#if UNITY_WEBGL && !UNITY_EDITOR
            WebGLInput.captureAllKeyboardInput=!visible;
#endif
        }
        void ResetRoom()
        {
            ShowRoom(false);
            peerConnected=peerPlaying=peerLoading=peerRequested=peerOffered=peerHost=false;
            teamRoom=false;ownKit=otherKit=null;
            peerWins=peerLosses=0;
            outgoing=null;
            if(soloField!=null){field=soloField;soloField=null;}
            if(round!=null && round.Opponent!=null)SetMode(ScreenMode.Lobby);
        }
        void QuitRoom()
        {
            JingshiRoom("close");
            ResetRoom();
        }
        void DropPeer()
        {
            peerConnected=false;
            if(round!=null && round.Opponent!=null)
            {
                JingshiRoom("hide");
                ShowRoom(false);
                if(peerPlaying || peerLoading)
                {
                    round.Result=round.Opponent.Result=Outcome.Disconnected;
                    EndPeer();
                }
            }
        }
        void RequestRematch()
        {
            if(!peerConnected || peerRequested || peerLoading || peerPlaying)return;
            peerRequested=true;
            JingshiSend("again");
            if(peerHost && peerOffered)HostBegin();
        }
        void HostBegin()
        {
            int seed=UnityEngine.Random.Range(1,int.MaxValue);
            JingshiSend((teamRoom?"squad ":"start ")+seed);
            PreparePeerRound(seed);
        }

        // Partners bring their own gear. Rivals use the same unmodified weapon.
        void PreparePeerRound(int seed)
        {
            if(soloField==null)soloField=field;
            view?.Dispose();
            field=FieldData.Read();
            if(teamRoom)
            {
                var kit=Array.Find(field.caches,c=>c.id=="cache-02");
                kit.position=new Vector3(-10,0,-19);
            }
            else
            {
                field.exits[0].name="A · 中央广场";
                field.exits[0].position=new Vector3(0,0,8);
                field.exits[1].name="B · 北路";
                field.exits[1].position=new Vector3(0,0,61);
            }
            var home=peerHost?ownKit:otherKit;
            var away=peerHost?otherKit:ownKit;
            var hostSetup=teamRoom?home.ForGame():new Profile{gun=home.gun};
            var guestSetup=teamRoom?away.ForGame():new Profile{gun=home.gun};
            var state=UnityEngine.Random.state;
            UnityEngine.Random.InitState(seed);
            var host=new Round(field,rules,hostSetup,false,0,null,teamRoom);
            var guest=new Round(field,rules,guestSetup,false,1,host,teamRoom);
            UnityEngine.Random.state=state;
            round=peerHost?host:guest;
            round.Sound=PlayTone;
            crouchToggle=false;waypoint=null;
            guestCommand=new PeerCommand{yaw=guest.Yaw,pitch=guest.Pitch};
            guestPosition=guest.Eye;
            poseWait=commandWait=0;
            lastControls=default;
            peerOffered=peerRequested=peerPlaying=receivedGuest=false;
            peerLoading=true;
            if(peerHost)
            {
                outgoing=new RoomState();
                if(teamRoom)outgoing.fieldState=new CoopState();
                guest.Sound=id=>{outgoing.cues.Add(id);if(id=="fire")PlayTone("shot");};
                guest.Beam=endpoint=>{outgoing.shot=true;outgoing.trace=endpoint;};
            }
            UpdateWaypoint();
            view=new RaidView(cam,field,rules,round);
        }

        void BeginPeerPlay()
        {
            peerPlaying=true;
            peerLoading=peerOffered=peerRequested=false;
            JingshiRoom("hide");ShowRoom(false);
            SetMode(ScreenMode.Action);
        }
        void EndPeer()
        {
            peerPlaying=peerLoading=false;
            if(round.Result==Outcome.Extracted||round.Result==Outcome.Victory)peerWins++;
            else if(round.Result==Outcome.Down||round.Result==Outcome.Outrun || teamRoom && round.Result==Outcome.Timeout)peerLosses++;
            if(round.TookShuttle && round.Result==Outcome.Extracted)
            {
                airlift=0;SetMode(ScreenMode.Airlift);
                view.Departure(round,0);PlayTone("shuttleLeave");return;
            }
            SetMode(ScreenMode.Results);
            PlayTone(round.Result==Outcome.Extracted||round.Result==Outcome.Victory?"exit":"damage");
        }

        void RoomPacket(string packet)
        {
            if(!peerConnected)return;
            if(round==null && otherKit==null && packet.StartsWith("kit ",StringComparison.Ordinal))
            {
                ReceiveKit(packet.Substring(4));
                if(peerHost && otherKit!=null)JingshiRoom("ready");
                return;
            }
            if(packet=="again" && (mode==ScreenMode.Results || mode==ScreenMode.Airlift) && !peerLoading)
            {
                peerOffered=true;
                if(peerRequested && peerHost)HostBegin();
                return;
            }
            if(peerHost)
            {
                if(packet=="loaded" && peerLoading)
                {
                    JingshiSend("go");BeginPeerPlay();return;
                }
                if(peerPlaying && packet.StartsWith("i{",StringComparison.Ordinal))
                {
                    var cmd=JsonUtility.FromJson<PeerCommand>(packet.Substring(1));
                    if(!float.IsFinite(cmd.yaw) || !float.IsFinite(cmd.pitch) ||
                        !float.IsFinite(cmd.held.move.x) || !float.IsFinite(cmd.held.move.y))return;
                    cmd.pitch=Mathf.Clamp(cmd.pitch,-78,78);
                    cmd.held.move=Vector2.ClampMagnitude(cmd.held.move,1);
                    cmd.taps|=guestCommand.taps;
                    guestCommand=cmd;
                }
                return;
            }
            bool squad=packet.StartsWith("squad ",StringComparison.Ordinal);
            if(otherKit!=null && (squad || packet.StartsWith("start ",StringComparison.Ordinal)) && !peerPlaying && !peerLoading &&
               (round==null || peerRequested) && int.TryParse(packet.Substring(6),out int seed))
            {
                teamRoom=squad;
                PreparePeerRound(seed);
                JingshiSend("loaded");return;
            }
            if(packet=="go" && peerLoading){BeginPeerPlay();return;}
            if(peerPlaying && packet.StartsWith("s{",StringComparison.Ordinal))
                ReceiveSnapshot(JsonUtility.FromJson<RoomState>(packet.Substring(1)));
        }

        bool PeerFrame()
        {
            string message;
            while((message=JingshiNext())!=null)
            {
                switch(message)
                {
                    case "@ui":ShowRoom(true);break;
                    case "@back":ResetRoom();break;
                    case "@host":peerHost=peerConnected=true;TransferKit();break;
                    case "@guest":peerConnected=true;peerHost=false;TransferKit();break;
                    case "@start":
                    case "@squad":
                        if(peerHost && peerConnected && otherKit!=null && !peerLoading && !peerPlaying)
                        {
                            teamRoom=message=="@squad";
                            HostBegin();
                        }
                        break;
                    case "@dropped":DropPeer();break;
                    default:
                        if(message.Length>1 && message[0]=='>')RoomPacket(message.Substring(1));
                        break;
                }
            }
            if(peerRoomUI || peerLoading)return true;
            if(round==null || round.Opponent==null || mode==ScreenMode.Airlift)return false;
            if(!peerPlaying)
            {
                if(Input.GetKeyDown(KeyCode.Escape))QuitRoom();
                return true;
            }
            float dt=Time.deltaTime;
            var own=ReadPeerCommand(dt);
            if(!peerPlaying)return true;
            if(peerHost)DriveRoom(own,dt);else DriveGuest(own,dt);
            UpdateWaypoint();
            view.Frame(round,own.held);
            if(round.Result!=Outcome.Active)EndPeer();
            else if(mode==ScreenMode.Action && pointerFreed!=round.SearchActive)SyncCursor();
            return true;
        }
    }
}
